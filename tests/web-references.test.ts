import { describe, expect, it } from 'vitest';
import { isReferenceCompatibleWithGrade, schoolStageFromGrade } from '../server/firecrawlService.ts';

describe('referências da internet compatíveis com a etapa do estudante', () => {
  it('reconhece a etapa pelo ano/série cadastrado', () => {
    expect(schoolStageFromGrade('2º Ano EF')).toBe('fundamental');
    expect(schoolStageFromGrade('1ª série EM')).toBe('medio');
    expect(schoolStageFromGrade('Pré II')).toBe('infantil');
    expect(schoolStageFromGrade('')).toBeNull();
  });

  it('tira a BNCC do Ensino Médio para uma aluna do 2º ano (caso real da demo)', () => {
    const medio = {
      title: 'ENSINO.MÉDIO - Portal Gov.br',
      url: 'https://www.gov.br/mec/pt-br/cne/arquivos/bncc_ensino_medio.pdf',
      domain: 'gov.br',
    };
    const fundamental = {
      title: 'EDUCAÇÃO É A BASE - BNCC',
      url: 'https://basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf',
      domain: 'basenacionalcomum.mec.gov.br',
    };
    expect(isReferenceCompatibleWithGrade(medio, '2º Ano EF')).toBe(false);
    expect(isReferenceCompatibleWithGrade(fundamental, '2º Ano EF')).toBe(true);
    expect(isReferenceCompatibleWithGrade(medio, '1ª série EM')).toBe(true);
  });

  it('página de banco de imagens não é referência educacional', () => {
    expect(
      isReferenceCompatibleWithGrade(
        { title: 'Imagens gratuitas de Números Animados', url: 'https://pixabay.com/pt/images/search/numeros/', domain: 'pixabay.com' },
        '2º Ano EF'
      )
    ).toBe(false);
  });
});
