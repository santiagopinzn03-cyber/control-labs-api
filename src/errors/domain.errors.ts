// Errores de dominio simples para la capa de servicios.
export class DomainError extends Error {
  constructor(public code: string, message: string) {
    super(message);
    this.name = 'DomainError';
  }
}

export class BusinessRuleError extends DomainError {
  constructor(message: string) {
    super('BUSINESS_RULE', message);
    this.name = 'BusinessRuleError';
  }
}

export class NotFoundError extends DomainError {
  constructor(message: string) {
    super('NOT_FOUND', message);
    this.name = 'NotFoundError';
  }
}
