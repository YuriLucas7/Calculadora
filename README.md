# Calculadora de Precificação Multicanal

Aplicação web para estimar o resultado de vendas em diferentes marketplaces. Os cálculos e dados salvos são processados no navegador, sem autenticação ou banco de dados.

A interface também contém um Hunter de produtos. A navegação usa rotas separadas para a calculadora e para a pesquisa de mercado, com suporte aos botões voltar e avançar do navegador.

## Como funciona

O usuário informa o preço de venda, o custo do produto, impostos e demais despesas. Para cada canal, a aplicação calcula:

- receita após descontos financiados pelo vendedor;
- comissão e tarifas do marketplace;
- repasse estimado;
- custos próprios da operação;
- lucro líquido por venda;
- margem sobre a receita;
- retorno sobre os custos diretos;
- preço de equilíbrio;
- preço mínimo para atingir uma meta de lucro ou margem.

Os valores são recalculados imediatamente após qualquer alteração. Campos monetários usam uma máscara de caixa preenchida da direita para a esquerda.

## Fórmulas principais

```text
Receita = preço anunciado - desconto financiado pelo vendedor
Repasse = receita - tarifas do marketplace + créditos
Lucro líquido = repasse - custos próprios
Margem = lucro líquido / receita × 100
```

Cada cobrança percentual é arredondada individualmente para centavos antes da soma.

Descontos financiados pela plataforma são apresentados como informação, mas não reduzem o repasse do vendedor. Descontos financiados pela loja reduzem a receita usada no cálculo.

## Regras dos canais

### Mercado Livre

- Utiliza 14% como referência inicial para anúncio Clássico.
- Utiliza 19% como referência inicial para anúncio Premium.
- As duas taxas podem ser ajustadas conforme a categoria e as condições da conta.
- Abaixo de R$ 79,00, o custo fixo por unidade é aplicado automaticamente para Flex e envio próprio: 50% do preço abaixo de R$ 12,50, R$ 6,25 até R$ 18,99, R$ 6,65 até R$ 48,99 e R$ 7,75 até R$ 78,99. Coleta, Agência e Full podem ser marcados como "sem custo fixo", e o valor também pode ser informado manualmente.
- A partir de R$ 79,00 (preço já com o desconto da loja), o frete grátis é ativado automaticamente.
- Quando o frete é pago pela loja, o custo real deve ser informado para entrar no cálculo.
- Permite informar tarifa fixa, logística, créditos e outras despesas.

### TikTok Shop

- Abaixo de R$ 50,00: comissão de 10% e tarifa fixa de R$ 4,00.
- A partir de R$ 50,00: comissão de 6% e tarifa fixa de R$ 6,00.
- O Programa da Taxa de Envio começa ativo em 6%, limitado a R$ 50,00 por produto.
- O programa pode ser desligado sem apagar a taxa e o teto configurados.

### SHEIN

- Vestuário feminino: comissão inicial de 20%.
- Outras categorias: comissão inicial de 18%.
- A comissão é calculada sobre o preço final após descontos e cupons financiados pela loja.
- Custos adicionais podem ser informados manualmente.

### Shopee

- A tabela de referência aplica comissão e tarifa por item conforme a faixa de preço e o tipo de vendedor. Confira os valores no extrato da sua conta.
- O modo manual permite informar comissão, tarifa por item e faixas personalizadas. Contas com tarifas já informadas continuam no modo manual.
- A tarifa principal usa o valor dos produtos após cupons financiados pela loja, sem incluir o frete pago pelo comprador.
- A comissão extra de afiliado usa o valor líquido após descontos, cupons e incentivos informados.
- Frete personalizado representa a parte descontada do vendedor. O teto de comissão pode ser informado se a conta tiver esse limite.

As regras configuradas na conta do vendedor devem prevalecer sobre os valores iniciais da aplicação.

## Recursos

- Comparação simultânea entre quatro marketplaces.
- Modos rápido e avançado.
- Temas claro e escuro.
- Layout responsivo construído com Bootstrap.
- Simulador de preços alternativos.
- Diagnósticos de custos e alertas de mudança de faixa.
- Auditoria do cálculo sempre visível, com cada valor descontado, a base de cálculo e o percentual sobre a receita.
- Perfis de produtos e tarifas.
- Criação, duplicação, renomeação e exclusão de cenários.
- Backup e restauração em JSON.
- Exportação da comparação em CSV.
- Impressão otimizada para PDF.
- Instalação como PWA e funcionamento offline após o primeiro acesso.
- Sidebar responsivo com rotas para Calculadora e Hunter.
- Hunter com comparação de preços, estatísticas e envio do anúncio escolhido para a calculadora.
- Conectores isolados por marketplace, preparados para APIs oficiais.

## Hunter e API opcional

A interface do Hunter faz parte do build estático. A consulta automática exige um pequeno serviço separado porque tokens oficiais não podem ficar expostos no navegador.

O conector inicial do Mercado Livre está em `server/hunter-server.mjs`. Sem credenciais, o Hunter mantém os atalhos de pesquisa externa e informa que a busca interna ainda precisa ser ativada.

Para executar localmente:

```bash
copy .env.example .env
npm run hunter:api
```

Em outro terminal:

```bash
npm run dev
```

Variáveis necessárias:

```text
Frontend: VITE_HUNTER_API_URL
Backend: MERCADO_LIVRE_ACCESS_TOKEN
Backend: HUNTER_ALLOWED_ORIGINS
```

O token deve ser configurado exclusivamente no serviço do backend, nunca como uma variável `VITE_*`.

## Armazenamento

Rascunhos, preferências, perfis e cenários são armazenados somente no `localStorage` do navegador. Nenhuma informação é enviada para um servidor.

Limpar os dados do navegador remove as informações salvas. O backup em JSON pode ser utilizado para transferir ou restaurar os dados.

## Executar localmente

Requer Node.js 20.19 ou superior.

```bash
npm ci
npm run dev
```

Abra o endereço exibido pelo Vite.

## Validação e build

```bash
npm test
npm run lint
npm run format:check
npm run build
```

O build de produção é gerado em `dist/`.

## Deploy como site estático

Configuração de exemplo:

```text
Build command: npm ci && npm run build
Publish directory: dist
```

Não é necessário configurar servidor, banco de dados ou variáveis de ambiente para a calculadora. A busca automática do Hunter requer o serviço opcional descrito acima.

## Estrutura principal

```text
src/components/               interface e componentes reutilizáveis
src/config/marketplaces.js    configurações iniciais dos canais
src/hooks/                    persistência e preferências do navegador
src/services/pricingEngine.js motor de cálculo e busca de preços
src/styles/                   estilos responsivos e temas
server/hunter-server.mjs      proxy seguro para APIs dos marketplaces
tests/                        testes das regras e fronteiras de preço
```

## Limitações

- Tarifas podem variar por categoria, campanha, reputação, logística e condições comerciais.
- O custo de frete deve representar a parcela realmente paga pelo vendedor.
- Impostos são calculados somente a partir do percentual ou valor informado.
- Promoções temporárias e benefícios individuais não são aplicados automaticamente.
- Os resultados são estimativas para apoio à decisão e devem ser conferidos com os simuladores oficiais dos canais.
