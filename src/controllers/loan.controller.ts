import { Request, Response, NextFunction } from 'express';
import { ICreateLoanRequestDTO } from '../dtos/loan.dto';
import { DomainError } from '../errors/domain.errors';
import { prisma } from '../db/prisma';
import { PrismaLoanRepository } from '../repositories/prisma-loan.repository';
import { LoanService } from '../services/loan.service';

const loanService = new LoanService(new PrismaLoanRepository(prisma));

export class LoanController {
  public static createLoan = async (
    req: Request<Record<string, string>, unknown, ICreateLoanRequestDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
      }
      const loan = await loanService.createLoan({
        ...req.body,
        guardaId: req.user.id
      });
      res.status(201).json({ success: true, data: loan });
    } catch (error) {
      next(error);
    }
  };

  public static getLoansByFilter = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const roomId =
        typeof req.query.roomId === 'string' ? req.query.roomId : undefined;
      const filters: Record<string, unknown> = {};
      if (req.user?.rol === 'INSTRUCTOR') {
        filters.instructorId = req.user.id;
      }
      if (req.user?.rol === 'GUARDA') {
        filters.guardaId = req.user.id;
      }
      const loans = await loanService.getLoans({
        roomId,
        ...((req.user?.rol === 'INSTRUCTOR' ? { instructorId: req.user.id } : {})),
        ...((req.user?.rol === 'GUARDA' ? { guardaId: req.user.id } : {}))
      });
      res.status(200).json({ success: true, data: loans });
    } catch (error) {
      next(error);
    }
  };

  public static getLoanById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const id = Number(req.params.id);
      const ownership = req.user?.rol === 'INSTRUCTOR'
        ? { instructorId: req.user.id }
        : req.user?.rol === 'GUARDA'
          ? { guardaId: req.user.id }
          : {};
      const loan = await loanService.getLoanDetail(id, ownership);
      res.status(200).json({ success: true, data: loan });
    } catch (error) {
      next(error);
    }
  };

  public static acceptLoanInventory = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.');
      }
      const id = Number(req.params.id);
      const loan = await loanService.acceptLoan(id, req.user.id);
      res.status(200).json({ success: true, data: loan });
    } catch (error) {
      next(error);
    }
  };
}