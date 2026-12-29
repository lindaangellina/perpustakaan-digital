export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly kode: string,
    message: string,
    public readonly kolom?: Record<string, string>,
  ) {
    super(message);
  }
}
