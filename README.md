# Calculadora de Precificação Paviosi

Aplicativo web estático para comparar Mercado Livre, TikTok Shop, SHEIN e Shopee Brasil na mesma tela. O cálculo é executado inteiramente no navegador, sem backend, login, banco de dados ou integração com contas de marketplace.

## Recursos

- Compara repasse, custos, lucro e margem dos quatro canais.
- Mantém um marketplace em foco e apresenta os demais em um resumo compacto.
- Exibe ROI, preço comercial sugerido e rebates/créditos do Mercado Livre.
- Separa descontos no repasse de custos pagos fora do marketplace.
- Distingue cupom financiado pela loja de cupom financiado pela plataforma.
- Calcula preço de equilíbrio e preço mínimo para meta em reais ou margem.
- Reavalia cada faixa de preço e alerta para quedas de sobra nas fronteiras.
- Aplica automaticamente a regra TikTok vigente desde 15/07/2026.
- Permite configurar comissão, tarifa fixa, frete, afiliado, publicidade, logística, antecipação e outras cobranças.
- Permite cadastrar faixas manuais da Shopee sem apresentar uma tabela não confirmada como oficial.
- Salva rascunhos e até 20 cenários no `localStorage`, com opção de limpar tudo.
- Layout responsivo em Bootstrap: quatro colunas em telas largas, duas em tablets e cartões empilhados no celular.
- Tema claro e escuro com preferência persistida no navegador.
- Oferece modos rápido e avançado para manter a tela objetiva.
- Usa máscara monetária de caixa, digitada da direita para a esquerda.
- Inclui simulador de preços, diagnóstico automático e auditoria das fórmulas.
- Salva perfis de produtos e tarifas, além de duplicar, renomear e excluir cenários.
- Exporta backup JSON, comparação CSV e impressão otimizada para PDF.
- Pode ser instalado como PWA e continua disponível offline após o primeiro acesso.

## Como executar

Requer Node.js 20.19+ ou 22.12+.

```bash
npm ci
npm run dev
```

Abra o endereço exibido pelo Vite.

### Testes, lint e build

```bash
npm test
npm run lint
npm run build
```

O build de produção é gerado em `dist/`.

## Deploy no Render Static Site

- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- Backend: nenhum

## Regras e atualização

As regras ficam separadas da interface:

- `src/services/pricingEngine.js`: motor de cálculo, faixas e busca de preço mínimo.
- `src/config/marketplaces.js`: metadados, padrões confirmados e fontes oficiais.
- `tests/pricingEngine.test.js`: cenários de referência e bordas de faixa.

Para atualizar uma regra confirmada, altere a configuração/módulo correspondente, atualize a data e o link em `SOURCE_LINKS`, acrescente um teste para a fronteira e rode todos os comandos de validação.

### Fontes consultadas em 01/12/2026

- [Mercado Livre — custos por vender](https://developers.mercadolivre.com.br/pt_br/gerenciamento-de-pagamentos/comissao-por-vender): percentuais variam por categoria e tipo de anúncio; o custo fixo também pode depender da logística. A interface pede os valores do simulador da conta.
- [TikTok Shop — tarifa de comissão](https://seller-br.tiktok.com/university/essay?knowledge_id=24428156307201): desde 15/07/2026, 10% + R$ 4 abaixo de R$ 50 e 6% + R$ 6 a partir de R$ 50, sobre o preço após desconto do vendedor e sem descontar subsídio da plataforma.
- [TikTok Shop — programa de taxas de envio](https://seller-br.tiktok.com/university/essay?knowledge_id=5665577566734097): 6% com teto de R$ 50 por produto quando aplicável; permanece opcional no app.
- [SHEIN — política de comissão](https://m.shein.com/br/About-US-a-1420.html): 20% para vestuário feminino desde 22/10/2025 e 18% para demais categorias desde 01/03/2026.
- [Shopee — termos de serviço](https://help.shopee.com.br/portal/4/article/77113-Termos-de-Servi%C3%A7o-da-Shopee): confirma a cobrança e a base geral, mas a tabela pública completa por condição CNPJ não pôde ser confirmada. Por isso, faixas e valores são manuais e devem ser conferidos na Central do Vendedor.

Promoções temporárias e benefícios de novos vendedores não são usados como padrão.

## Convenções reaproveitadas do EduControl

O front-end do EduControl foi usado somente como referência de estrutura e permaneceu inalterado. Foram reaproveitados os padrões de React + Vite em JavaScript, separação entre `components`, `hooks`, `services`, `utils`, `config` e estilos, componentes reutilizáveis, módulos ES, testes com `node:test`, Prettier e Oxlint.

Foram adaptados o domínio, o design, a navegação e a persistência para uma calculadora estática. Não foram trazidos autenticação, API, credenciais, dados reais ou módulos escolares.

## Limites da estimativa

- Mercado Livre: categoria, reputação, modalidade logística, peso e dimensões podem alterar custos. Use o simulador oficial do anúncio.
- Shopee: cadastre manualmente as faixas exibidas na conta CNPJ.
- Impostos: o app só usa a alíquota ou valor informado; não presume regime tributário.
- Arredondamento: cada cobrança é arredondada para centavos antes da soma.
- A unidade simulada é sempre uma unidade comercial; um kit anunciado como item conta como um item.

Nenhum custo real da Paviosi está incluído no código.
