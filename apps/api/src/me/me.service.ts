import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import { unlink, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import {
  publicEmployeeSelect,
  type PublicEmployee,
} from '../common/utils/employee-response.js';
import {
  extensionForPhotoMime,
  getMaxUploadBytes,
  getUploadDir,
  isAllowedPhotoMimeType,
  toPublicPhotoUrl,
} from '../common/utils/upload-path.js';
import { ProfileEventsService } from '../events/profile-events.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ChangePasswordDto } from './dto/change-password.dto.js';
import type { UpdateProfileDto } from './dto/update-profile.dto.js';

type UploadedPhoto = {
  buffer: Buffer;
  mimetype: string;
  size: number;
};

@Injectable()
export class MeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly profileEvents: ProfileEventsService,
  ) {}

  async getProfile(employeeId: string): Promise<PublicEmployee> {
    return this.requireEmployee(employeeId);
  }

  async updateProfile(
    employeeId: string,
    dto: UpdateProfileDto,
    photo?: UploadedPhoto,
  ): Promise<PublicEmployee> {
    const employee = await this.requireActiveEmployee(employeeId);
    const data: { phoneNumber?: string; photoUrl?: string } = {};
    let nextPhotoUrl: string | undefined;
    let previousPhotoPath: string | null = null;

    if (
      dto.phoneNumber !== undefined &&
      dto.phoneNumber !== employee.phoneNumber
    ) {
      data.phoneNumber = dto.phoneNumber;
    }

    if (photo) {
      nextPhotoUrl = await this.savePhoto(photo);
      if (nextPhotoUrl !== employee.photoUrl) {
        data.photoUrl = nextPhotoUrl;
        previousPhotoPath = employee.photoUrl;
      }
    }

    if (Object.keys(data).length === 0) {
      return employee;
    }

    const updated = await this.prisma.employee.update({
      where: { id: employeeId },
      data,
      select: publicEmployeeSelect,
    });

    const actor = { id: updated.id, fullName: updated.fullName };

    if (data.phoneNumber !== undefined) {
      await this.profileEvents.publishPhoneUpdated(actor, {
        phoneNumber: data.phoneNumber,
      });
    }

    if (data.photoUrl !== undefined) {
      await this.profileEvents.publishPhotoUpdated(actor, {
        photoUrl: data.photoUrl,
      });
      await this.deleteLocalPhoto(previousPhotoPath);
    }

    return updated;
  }

  async changePassword(
    employeeId: string,
    dto: ChangePasswordDto,
  ): Promise<{ success: true }> {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      select: {
        id: true,
        fullName: true,
        passwordHash: true,
        isActive: true,
      },
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    if (!employee.isActive) {
      throw new ForbiddenException('Account inactive');
    }

    const currentMatches = await bcrypt.compare(
      dto.currentPassword,
      employee.passwordHash,
    );

    if (!currentMatches) {
      throw new BadRequestException('Current password is incorrect');
    }

    const alreadyUsingNewPassword = await bcrypt.compare(
      dto.newPassword,
      employee.passwordHash,
    );

    if (alreadyUsingNewPassword) {
      return { success: true };
    }

    const passwordHash = await bcrypt.hash(dto.newPassword, 10);

    await this.prisma.employee.update({
      where: { id: employeeId },
      data: { passwordHash },
    });

    await this.profileEvents.publishPasswordChanged({
      id: employee.id,
      fullName: employee.fullName,
    });

    return { success: true };
  }

  private async requireEmployee(employeeId: string): Promise<PublicEmployee> {
    const employee = await this.prisma.employee.findUnique({
      where: { id: employeeId },
      select: publicEmployeeSelect,
    });

    if (!employee) {
      throw new NotFoundException('Employee not found');
    }

    return employee;
  }

  private async requireActiveEmployee(
    employeeId: string,
  ): Promise<PublicEmployee> {
    const employee = await this.requireEmployee(employeeId);

    if (!employee.isActive) {
      throw new ForbiddenException('Account inactive');
    }

    return employee;
  }

  private async savePhoto(photo: UploadedPhoto): Promise<string> {
    if (!isAllowedPhotoMimeType(photo.mimetype)) {
      throw new BadRequestException(
        'Photo must be image/jpeg, image/png, or image/webp',
      );
    }

    const maxBytes = getMaxUploadBytes();
    if (photo.size > maxBytes) {
      throw new BadRequestException(`Photo must be at most ${maxBytes} bytes`);
    }

    const extension = extensionForPhotoMime(photo.mimetype);
    if (!extension) {
      throw new BadRequestException('Unsupported photo type');
    }

    const filename = `${randomUUID()}${extension}`;
    const absolutePath = join(getUploadDir(), filename);
    await writeFile(absolutePath, photo.buffer);
    return toPublicPhotoUrl(filename);
  }

  private async deleteLocalPhoto(photoUrl: string | null): Promise<void> {
    if (!photoUrl || !photoUrl.startsWith('/uploads/')) {
      return;
    }

    const filename = basename(photoUrl);
    if (!filename || filename === '.' || filename === '..') {
      return;
    }

    await unlink(join(getUploadDir(), filename)).catch(() => undefined);
  }
}
