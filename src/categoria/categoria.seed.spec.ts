import { CategoriaSeed } from './categoria.seed'
import { CATEGORIAS_CATALOGO } from './categorias.catalogo'

describe('CategoriaSeed', () => {
  const criar = (bulkWrite: jest.Mock) =>
    new CategoriaSeed({ bulkWrite } as any)

  it('deve criar ou atualizar todas as categorias em uma só operação', async () => {
    const bulkWrite = jest
      .fn()
      .mockResolvedValue({ upsertedCount: 14, modifiedCount: 12 })

    await criar(bulkWrite).seed()

    expect(bulkWrite).toHaveBeenCalledTimes(1)
    const [operacoes] = bulkWrite.mock.calls[0]
    expect(operacoes).toHaveLength(CATEGORIAS_CATALOGO.length)
    expect(
      operacoes.find((o: any) => o.updateOne.filter.codigo === 'MASSAS'),
    ).toMatchObject({
      updateOne: {
        update: { $set: { nome: 'Massas', categoriaPai: 'MERCEARIA_SECA' } },
        upsert: true,
      },
    })
  })

  it('não deve impedir a subida quando outra instância criou as categorias', async () => {
    const seed = criar(jest.fn().mockRejectedValue({ code: 11000 }))
    await expect(seed.seed()).resolves.toBeUndefined()
  })

  it('deve propagar qualquer outro erro do banco', async () => {
    const seed = criar(jest.fn().mockRejectedValue(new Error('sem conexão')))
    await expect(seed.seed()).rejects.toThrow('sem conexão')
  })
})
