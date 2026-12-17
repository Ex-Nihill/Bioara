import { FormatarDinheiroPipe } from './formatar-dinheiro-pipe';

describe('FormatarDinheiroPipe', () => {
  const pipe = new FormatarDinheiroPipe();

  it('formats numbers as Brazilian reais', () => {
    expect(pipe.transform(1234.5)).toBe('R$\u00a01.234,50');
    expect(pipe.transform(0)).toBe('R$\u00a00,00');
  });
});
