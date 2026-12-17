# Organizaê

Aplicativo em Expo/React Native para organizar contas mensais e compras no cartão.

## Executar

Instale uma versão do Node.js compatível com o Expo SDK 56. Depois execute:

```sh
npm install
npm start
```

Abra o projeto no Expo Go em um aparelho compatível ou execute `npm run ios` em um Mac com Xcode. Para verificar a lógica e os tipos, execute `npm test` e `npm run typecheck`.

A abertura nativa personalizada deve ser conferida em uma build de desenvolvimento ou de produção: o Expo Go não reproduz fielmente a tela inicial configurada. No navegador, a abertura fica visível por pelo menos 1,5 segundo e permanece enquanto os dados são lidos; o logo também fica no cabeçalho.

## Estrutura

- `App.tsx`: coordena as seções e as ações do aplicativo.
- `src/components`: interface, formulários e janelas de confirmação.
- `src/domain`: regras financeiras, datas e validação dos dados.
- `src/hooks` e `src/storage`: estado dos dados e persistência local.

## Como funciona

- Abra ou feche as seções e cada conta para visualizar ou editar seus detalhes.
- Selecione datas pelo calendário; para contas, o vencimento deve pertencer ao mês selecionado.
- Erros de preenchimento e confirmações de exclusão são exibidos em uma janela do aplicativo; cancelar uma exclusão mantém os dados.
- Água, luz, internet e IPTU têm valores e vencimentos independentes em cada mês. Informe o valor e a data de vencimento do mês selecionado e toque em **Salvar**.
- Adicione outras contas fixas pelo nome: elas aparecem em todos os meses, com valores e pagamentos independentes. Ao excluir uma conta fixa personalizada, seus valores e pagamentos de todos os meses são excluídos.
- Adicione contas avulsas ao mês selecionado. É possível alterar o valor, marcar como paga ou excluir cada uma; elas não são repetidas nos outros meses.
- Configure os dias de fechamento e vencimento do cartão e cadastre a data, o valor total e a quantidade de parcelas de cada compra. A primeira parcela aparece no mês de vencimento da fatura: compras no próprio dia do fechamento entram nessa fatura; depois dele, na seguinte. Eventuais centavos restantes são distribuídos pelas primeiras parcelas.
- Se o vencimento for igual ou anterior ao fechamento, considera-se que ocorre no mês seguinte ao fechamento; caso contrário, no mesmo mês. Dias inexistentes são limitados ao último dia do mês. Não há ajuste automático para fins de semana, feriados ou regras específicas do banco.
- Ao alterar as datas do cartão, as compras com data informada são recalculadas e o pagamento continua vinculado ao número da parcela. Compras anteriores sem data mantêm seus meses até que a data seja informada na seção de atualização.
- O estado aparece como **Pendente**, **Pago** ou **Atrasado**; use **Marcar como paga** ou **Desfazer** para atualizar. Contas e parcelas não pagas ficam atrasadas no dia seguinte ao vencimento. O cartão usa o dia de vencimento configurado.
- Contas antigas sem data são preservadas e solicitam um vencimento ao editar. Até a data ser informada, elas ficam atrasadas após o fim do mês, como na versão anterior. Novas contas exigem data válida no mês selecionado.
- A exclusão de uma compra remove todas as suas parcelas e marcações de pagamento.

Os dados ficam apenas no aparelho, sem criptografia, conta ou sincronização. Desinstalar o aplicativo pode apagá-los; não há backup no aplicativo.

## Publicação

### Versão web

Execute `npm run build:web` para gerar a pasta `dist`. Publique o conteúdo dessa pasta em uma hospedagem estática com HTTPS, como o Netlify Drop. Os arquivos publicados do aplicativo ficam disponíveis para quem acessar o endereço; eles não incluem as contas salvas no navegador.

No iPhone, abra o endereço no Safari, toque em **Compartilhar** > **Adicionar à Tela de Início**, ative **Abrir como App Web** se essa opção aparecer e toque em **Adicionar**. Para atualizar o site após alterações, gere a pasta novamente e publique a nova versão.

Os dados não são sincronizados entre aparelhos nem necessariamente entre o Safari e o atalho. Limpar os dados do navegador ou remover o app web pode apagá-los. A versão web precisa de conexão para carregar; não há garantia de funcionamento offline.

### App Store

Esta é uma primeira versão, ainda não validada nem pronta para publicar. Antes de enviar à App Store, teste em dispositivos iOS, configure o identificador exclusivo do aplicativo e ícones, crie a conta de desenvolvedor Apple e prepare os dados de privacidade, capturas de tela e demais informações exigidas pela Apple. O build e envio podem ser feitos com EAS Build/EAS Submit ou em um Mac com Xcode.
