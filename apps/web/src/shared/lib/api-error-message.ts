const KNOWN_MESSAGES: Record<string, string> = {
  'Already checked in today': 'Anda sudah absen masuk hari ini',
  'Check-in required before check-out': 'Anda harus absen masuk terlebih dahulu',
  'Already checked out today': 'Anda sudah absen pulang hari ini',
  'Current password is incorrect': 'Password saat ini salah',
  'Account inactive': 'Akun tidak aktif',
  'Photo must be image/jpeg, image/png, or image/webp':
    'Foto harus berformat JPEG, PNG, atau WebP',
  'Unsupported photo type': 'Format foto tidak didukung',
  'Employee not found': 'Karyawan tidak ditemukan',
  'Email already exists': 'Email sudah terdaftar',
};

export function toUserFacingApiMessage(message: string): string {
  if (KNOWN_MESSAGES[message]) {
    return KNOWN_MESSAGES[message];
  }

  if (message.startsWith('Photo must be at most')) {
    return 'Ukuran foto maksimal 2MB';
  }

  return message;
}
