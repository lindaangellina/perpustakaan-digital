import { NextFunction, Request, Response } from "express";

export function cacheKatalog(res: Response, detik = 60) {
  res.set("Cache-Control", `private, max-age=${detik}`);
}

export function tanpaCache(_req: Request, res: Response, next: NextFunction) {
  res.set("Cache-Control", "no-store");
  next();
}
