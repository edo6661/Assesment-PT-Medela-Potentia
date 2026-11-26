import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Role } from '@prisma/client';
import type { Server, Socket } from 'socket.io';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ProfileEventMessage } from './profile-event.js';

const PROFILE_UPDATED_EVENT = 'admin.profile_updated';
const HRD_ADMIN_ROOM = 'hrd_admin';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  },
})
@Injectable()
export class RealtimeGateway implements OnGatewayInit, OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  afterInit(server: Server): void {
    server.use(async (client, next) => {
      try {
        await this.authenticateAdmin(client);
        next();
      } catch {
        next(new Error('Unauthorized'));
      }
    });
  }

  async handleConnection(client: Socket): Promise<void> {
    await client.join(HRD_ADMIN_ROOM);
  }

  emitProfileUpdated(event: ProfileEventMessage): void {
    this.server?.to(HRD_ADMIN_ROOM).emit(PROFILE_UPDATED_EVENT, event);
  }

  private async authenticateAdmin(client: Socket): Promise<void> {
    const token = this.extractToken(client);
    const payload = await this.jwtService.verifyAsync<{
      sub: string;
    }>(token);

    const employee = await this.prisma.employee.findUnique({
      where: { id: payload.sub },
      select: {
        role: true,
        isActive: true,
      },
    });

    if (!employee || !employee.isActive || employee.role !== Role.HRD_ADMIN) {
      throw new Error('Forbidden');
    }
  }

  private extractToken(client: Socket): string {
    const token = client.handshake.auth?.token;
    if (typeof token !== 'string' || token.length === 0) {
      throw new Error('Missing auth token');
    }
    return token;
  }
}
