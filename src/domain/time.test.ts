import { dayMonth, minutesToSpMidnight } from './time';

describe('minutos até a meia-noite de Brasília', () => {
  it('ao meio-dia de São Paulo faltam 12 horas', () => {
    expect(minutesToSpMidnight(Date.parse('2026-12-12T15:00:00.000Z'))).toBe(720);
  });

  it('o último minuto conta inteiro, sem mostrar zero', () => {
    expect(minutesToSpMidnight(Date.parse('2026-12-13T02:59:30.000Z'))).toBe(1);
  });

  it('na virada do dia o prazo recomeça em 24 horas', () => {
    expect(minutesToSpMidnight(Date.parse('2026-12-13T03:00:00.000Z'))).toBe(1440);
  });
});

describe('dayMonth', () => {
  it('separa dia e mês de um dia AAAA-MM-DD, com os zeros', () => {
    expect(dayMonth('2026-12-01')).toEqual(['01', '12']);
    expect(dayMonth('2027-03-15')).toEqual(['15', '03']);
  });
});
