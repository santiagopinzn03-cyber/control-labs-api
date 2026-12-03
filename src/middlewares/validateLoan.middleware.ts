import { Request, Response, NextFunction } from 'express';
import { ICreateLoanRequestDTO } from '../dtos/loan.dto';

const isCreateLoanDTO = (value: unknown): value is ICreateLoanRequestDTO => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }

  const loan = value as Record<string, unknown>;
  return (
    Object.keys(loan).every((key) => key === 'roomId' || key === 'instructorId' || key === 'numeroPc') &&
    typeof loan.roomId === 'string' &&
    loan.roomId.trim() !== '' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(loan.roomId) &&
    typeof loan.instructorId === 'string' &&
    loan.instructorId.trim() !== '' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(loan.instructorId) &&
    typeof loan.numeroPc === 'number' &&
    Number.isInteger(loan.numeroPc)
  );
};

export const validateLoanPayload = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const body: unknown = req.body;

  if (!isCreateLoanDTO(body)) {
    res.status(400).json({
      success: false,
      error: 'Datos del préstamo inválidos.'
    });
    return;
  }

  next();
};

export const validateLoanIdParameter = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { id } = req.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId < 1) {
    res.status(400).json({
      success: false,
      error: 'El identificador del préstamo debe ser un número entero positivo.'
    });
    return;
  }
  next();
};

export const validateLoanSearchQuery = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { roomId } = req.query;
  if (
    roomId !== undefined &&
    (typeof roomId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(roomId))
  ) {
    res.status(400).json({
      success: false,
      error: 'El parámetro roomId debe ser un UUID válido.'
    });
    return;
  }
  next();
};