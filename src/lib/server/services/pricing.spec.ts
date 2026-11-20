import { describe, expect, it } from 'vitest';
import { calcularEstimativa, type RegraPreco } from './pricing';

const regraV3: RegraPreco = {
	valorHoraCentavos: 150_00,
	margemPercentual: 15,
	capacidadeSemanalHoras: 40,
	multiplicadorPct: { baixa: 100, media: 115, alta: 130 }
};

// Exemplo do protótipo: app de barbearia, 5 funcionalidades (24 + 60 + 48 + 16 + 56 = 204 h)
const barbearia = {
	custoBaseCentavos: 8_000_00,
	horasFuncionalidades: [24, 60, 48, 16, 56],
	complexidade: 'media' as const,
	temOutro: false
};

describe('calcularEstimativa', () => {
	it('calcula a faixa do exemplo do protótipo (RN05, RN15)', () => {
		const e = calcularEstimativa(regraV3, barbearia);
		expect(e.horasTotais).toBe(204);
		expect(e.custoCentralCentavos).toBe(44_390_00);
		expect(e.custoMinCentavos).toBe(37_500_00);
		expect(e.custoMaxCentavos).toBe(51_000_00);
		expect([e.prazoMinSemanas, e.prazoMaxSemanas]).toEqual([5, 7]);
		expect(e.preliminar).toBe(false);
	});

	it('força complexidade alta e marca como preliminar quando há “Outro” (RN04)', () => {
		const e = calcularEstimativa(regraV3, { ...barbearia, temOutro: true });
		expect(e.complexidade).toBe('alta');
		expect(e.preliminar).toBe(true);
	});

	it('é determinística para a mesma entrada e regra (RN07)', () => {
		expect(calcularEstimativa(regraV3, barbearia)).toEqual(calcularEstimativa(regraV3, barbearia));
	});

	it('recusa simulação sem funcionalidades', () => {
		expect(() => calcularEstimativa(regraV3, { ...barbearia, horasFuncionalidades: [] })).toThrow();
	});
});
