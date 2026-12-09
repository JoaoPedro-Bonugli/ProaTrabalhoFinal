# Segunda missão do LPF

A revisão está na cópia independente `LPF-Segunda-Missao`, na branch `feature/lpf-segunda-missao`, a partir de `6eb7be7`. A `main`, a produção, os arquivos de Planos e da página de leitura, os documentos legais e a verificação do Search Console ficaram intactos. O pedido de revisão do alerta de phishing segue sem confirmação. A configuração local preexistente do Live Server foi preservada, incluindo a alteração de porta já presente na cópia.

## Tecnologias e execução local

A versão revisada usa HTML5, CSS3, JavaScript puro no navegador, SDK oficial do Firebase por CDN, Firebase Authentication, Cloud Firestore com regras, localStorage e o modelo estático do GitHub Pages. Abra a pasta no VS Code e inicie o Live Server pelo `index.html`. Na configuração local desta cópia, a porta é 5502. Nenhuma instalação, compilação ou processo auxiliar é necessário. O acesso ao CDN já usado pelo projeto continua necessário para os recursos do Firebase.

Antes da autorização, a cópia foi validada com `js/social-config.js` desativado. Consulte o registro de validação ao final para a configuração local atual. Comunidade, Fórum, discussão, nova discussão e avaliação exibem um aviso de indisponibilidade. O restante do site mantém a configuração Auth anterior. O código social só carrega o SDK Firestore quando há configuração explícita, origem local exata e ID de projeto independente. A configuração de produção é rejeitada para o social.

## Arquivos

| Arquivos | Entrega |
| --- | --- |
| `index.html` | Caminhos do logo, redes, CTAs de cadastro e CTA de Planos compatíveis com o subcaminho do GitHub Pages. |
| `js/estante.js`, `js/minha-estante.js`, `pages/MinhaEstante.html` | Total canônico do catálogo somente leitura, total manual editável, validação de páginas, progresso legado e avaliações privadas. Formulário público voluntário disponível no ambiente autorizado. Removida a ação de registrar conclusão. |
| `js/social-config.js`, `js/firebase-config.js` | Seletor local protegido para um projeto de validação separado. Estante do teste separada por ID do projeto e UID. |
| `js/social-retorno.js`, `js/login.js`, `js/login-google.js` | Retorno do login existente para destinos internos predefinidos, somente no ambiente autorizado. Login comum continua enviando à Home. |
| `pages/Comunidade.html`, `pages/forum.html`, `pages/discussao.html`, `pages/nova-discussao.html`, `pages/avaliacao.html`, `css/social-lpf.css`, `js/social-lpf.js` | Comunidade, três telas do Fórum e formulário compartilhado. SDK modular por CDN, consultas limitadas, login, edição, exclusão, denúncias, curtidas, conteúdo encadeado, spoilers e compartilhamento de avaliações e discussões. |
| `firestore.rules` | Controle de leitura e gravação, propriedade por UID, validação, deduplicação e configuração mensal protegida. Removidos os caminhos para agregados e ranking antigos. |
| Removidos da missão anterior | `tools/social-emulator.cjs`, `firebase.json`, `package.json`, `package-lock.json`, `.gitignore` introduzido na missão, e `tests/estante.cjs`, `tests/estaticos.cjs`, `tests/firestore.cjs`, `tests/navegador.cjs` e `tests/social-service.cjs`. Também foram removidos os diretórios gerados de dependências e os downloads auxiliares da validação anterior. |

## Funcionalidades mantidas e simplificadas

- A estante guarda status, páginas, avaliação e comentário privado por UID. Um total ausente continua desconhecido. Valores de catálogo existentes foram preservados sem atribuir novos totais ou tratá-los como universais. Um progresso legado acima do total canônico é preservado até o usuário informar um valor válido ao editar.
- O visitante lê avaliações e pode copiar seus links dentro do ambiente configurado. O Fórum inteiro e todas as interações exigem login. A sessão é verificada antes de mostrar conteúdo protegido. O retorno ao login usa uma lista explícita de páginas e parâmetros validados. Publicar avaliação exige confirmação e um ID de catálogo. Importar nota e comentário da estante só preenche o formulário. Excluir uma publicação mantém o livro e a nota privada.
- Regras exigem autor imutável, campos e tipos previstos, data de servidor, ID determinístico para avaliação e curtida, e limites de consulta. As denúncias ficam restritas ao papel de moderação. O código de navegador não concede papéis. A interface usa texto simples para conteúdo de leitores e esconde spoilers até a ação do leitor. UIDs técnicos continuam necessários para autoria, mas a interface mostra somente apelido ou o rótulo “Leitor LPF” e não usa e-mail como nome público.
- A listagem é paginada por data, com 20 publicações por página. O filtro de categoria é executado no Firestore. A busca textual examina títulos e conteúdo das páginas carregadas, pois Firestore não fornece busca textual por substrings. A quantidade de comentários usa a agregação nativa `getCountFromServer` com limite de 50. O valor `50+` significa pelo menos 50. Em caso de erro da contagem, o número fica ausente. Nenhuma contagem é gravada pelo navegador.
- A curtida continua disponível para o usuário autenticado, com estado próprio. A contagem pública de curtidas foi retirada porque a consulta de agregação compartilha as permissões de leitura da coleção e colocaria em risco a privacidade das curtidas individuais. Saíram a classificação de popularidade e os livros mais comentados, pois os agregados globais não podem ser mantidos com confiança pelo cliente. O ranking mensal e as conclusões foram retirados desta etapa.
- As duas referências foram conferidas no Figma em modo de visualização. O quadro **Comunidade 3** usa cabeçalho marrom, fundo bege, cartões de avaliações à esquerda e destaques na lateral. A revisão preserva essa hierarquia e usa o Livro do Mês na lateral. **Página do Fórum aberto 4** usa leitura e respostas na coluna principal com apoio lateral. A discussão aberta segue essa composição, com passagem para uma coluna em telas estreitas. Métricas retiradas e sugestões de tópicos sem fonte real não ocupam a lateral. A equivalência visual com dados reais de teste depende de habilitar o ambiente. [Comunidade 3](https://www.figma.com/design/UzOvVn45e4bprbEg4hV9y6/Clube-do-Livro?node-id=775-18411) · [Fórum aberto 4](https://www.figma.com/design/UzOvVn45e4bprbEg4hV9y6/Clube-do-Livro?node-id=775-25265)

## Firebase de validação, após autorização

1. Autorizar a criação de um projeto de testes separado ou indicar um projeto já existente que possa ser configurado. Usar somente contas e conteúdo fictícios. Manter a configuração Web de produção fora de `js/social-config.js`.
2. No projeto autorizado, registrar um app Web e ativar Firebase Authentication por e-mail/senha. Para testar Google, habilitar o provedor separadamente. Autorizar o host local correspondente no Auth se o provedor exigir. Usar o mesmo projeto para Auth e Firestore.
3. Criar o Firestore no projeto autorizado com acesso inicialmente bloqueado. Revisar e publicar `firestore.rules` apenas no projeto de teste. Criar o índice composto da coleção `discussions` com `category` ascendente e `createdAt` descendente, com escopo de coleção.
4. Após essas etapas e somente na cópia local, preencher o módulo ignorado `js/social-config.local.js` com o formato abaixo. Trocar a origem se o Live Server usar outra porta. O projeto é checado novamente antes de inicializar Firestore. A checagem local evita ativação acidental. A autorização de dados permanece responsabilidade das regras do Firestore.
5. Para definir o Livro do Mês, criar uma discussão de teste da categoria Leitura do mês vinculada ao livro. Uma pessoa autorizada cadastra o documento canônico `month/current` no Console com os campos string `month` no formato `AAAA-MM` em America/Sao_Paulo, `book` com o ID do catálogo e `discussion` com o ID da discussão correspondente. Comunidade, Fórum e discussão leem o mesmo registro. Sem registro válido para o mês, mostram estado vazio. A fixação de tópico ainda pode usar o documento confiável `forumConfig/pinned` com o campo string `id`. O app não disponibiliza painel administrativo.

```js
export default {
  habilitado: true,
  origem: 'http://127.0.0.1:5502',
  firebase: {
    projectId: 'id-do-projeto-de-teste-autorizado',
    authDomain: 'id-do-projeto-de-teste-autorizado.firebaseapp.com',
    apiKey: 'chave-publica-do-app-web',
    appId: 'id-do-app-web',
  },
};
```

## Roteiro manual no navegador

| Cenário | Resultado esperado |
| --- | --- |
| **Sem Firebase social**. Abra a Home, navegue pelos CTAs e abra diretamente Comunidade, Fórum, discussão, nova discussão e avaliação. | Imagens e destinos resolvem. Cada tela social explica a indisponibilidade e esconde formulários e ações. |
| **Estante no projeto de teste**. Inclua um livro do catálogo e um manual. Tente editar ambos, informar um progresso inválido e trocar de conta. | O total do catálogo é somente leitura. O manual continua editável. Números negativos, fracionários ou acima do total conhecido são rejeitados. A segunda conta não enxerga a estante da primeira. |
| **Visitante e retorno**. Em uma janela sem sessão, abra o Fórum por URL direta e tente escrever uma avaliação. Faça login com uma conta fictícia. | A discussão e o formulário ficam ocultos antes de autenticar. O retorno restaura somente a página interna prevista. Sair ou trocar a conta limpa a interface protegida. |
| **Publicação voluntária**. Parta de uma nota privada na estante. Cancele o formulário, abra de novo, confirme e publique uma vez. Edite e exclua. | Nota preenche o formulário sem ser publicada ao abrir. Livro manual não é aceito. Há uma avaliação por conta e livro. Exclusão não remove a nota privada. |
| **Interações**. Use duas contas. Curta e descurta, comente, responda uma vez, denuncie e tente editar conteúdo da outra conta pela interface. | Uma curtida por conta. Uma camada de respostas. Denúncia fica restrita. A outra conta não ganha ações de edição ou exclusão. Spoilers exigem ação para aparecer. |
| **Consultas**. Crie discussões em categorias distintas, troque categoria, busque texto, avance a lista com mais de 20 itens e confira a contagem. | Filtro respeita categorias, busca respeita registros carregados e contagem nativa corresponde aos comentários acessíveis. |
| **Livro do Mês, link e falhas**. Cadastre um destaque pelo Console, abra a avaliação compartilhada sem sessão, teste rede offline e reduza a largura da janela. | O destaque é compartilhado entre telas, link mostra a avaliação, falhas não liberam o conteúdo protegido e a grade se ajusta em telas estreitas. O link de teste pressupõe a mesma origem local configurada. |
| **Regras**. Use a ferramenta de simulação do Console do projeto de teste para verificar leitura anônima de avaliações, proibição anônima do Fórum, usuário diferente do autor, gravação de campos extras, denúncias alheias e escrita em `month/current`. | Apenas os acessos explicitamente previstos são permitidos. Fluxos transacionais de deduplicação exigem também o roteiro nas páginas. |

## Verificações realizadas e limites

**Nesta revisão:** conferência da branch e dos diffs, abertura estática no Live Server, validação das 36 referências locais da Home no subcaminho e consulta direta às cinco rotas sociais no navegador. Todas exibiram o aviso sem controles de publicação. Os dois quadros do Figma foram vistos sem edição. Não foi criado ou configurado projeto Firebase e não foram enviados dados reais. As verificações no projeto Firebase, realizadas após a autorização, estão registradas ao final deste documento.

**Histórico anterior à revisão:** a versão emulada passou em 5 testes da estante e recursos estáticos, 8 de regras e serviço, incluindo deduplicação, e um roteiro em Chrome em 1440 px e 390 px. O roteiro cobriu autenticação por e-mail, dois UIDs, Fórum, respostas, spoiler, Livro do Mês, avaliação, curtida, compartilhamento, edição, denúncia, exclusão e falha de SDK. O GitHub Pages respondeu HTTP 200 para raiz, logo, redes, Cadastro e Planos naquele momento. O histórico não é evidência de que a nova conexão com o Firestore foi testada.

Antes de qualquer ativação externa, revisar privacidade, identificadores técnicos, moderação, retenção, exclusão física de subcoleções, menores e transferência de dados. Sem papel confiável autorizado pelo Firebase, o cliente não pode consultar denúncias nem alterar a configuração mensal. O Console do projeto de teste pode operar essas funções sob autorização separada.

## Leitura, painel e VLibras

A leitura permanece indisponível até o colega fornecer um contrato por ID canônico de catálogo, com verificação de sessão e acesso autorizado ao conteúdo. Livros manuais ou sem recurso terão fallback para a estante. A atualização de progresso precisará revalidar UID, edição e limites de páginas. A página e os arquivos do colega ficaram intactos.

O painel administrativo continua fora do escopo. Nas telas de login, cadastro e recuperação, o VLibras permanece em avaliação. O widget oficial executa código de terceiro no documento hospedeiro. Uma página separada de instruções em Libras permite testar a acessibilidade sem compartilhar DOM, campos ou valores com os formulários. [Manual oficial do VLibras](https://www.vlibras.gov.br/doc/widget/installation/webpageintegration.html)

## Validação no Firebase separado — 8 de dezembro de 2026

Projeto [LPF Social Validacao](https://console.firebase.google.com/project/lpf-social-validacao/overview), ID `lpf-social-validacao`, criado com autorização expressa. App Web `LPF Web Local`, Firebase Auth por e-mail/senha e Firestore Standard em `southamerica-east1` (São Paulo). Sem faturamento, Analytics, Gemini configurado, Firebase Hosting ou backups pagos. O Firestore começou fechado. O Console compilou e publicou o conteúdo de `firestore.rules` exclusivamente nesse projeto. A produção permanece fora da configuração social.

A configuração local passou a habilitar o projeto novo somente na origem `http://127.0.0.1:5502`. O GitHub Pages e qualquer outra origem continuam fora dessa habilitação. O registro `month/current` foi preenchido para dezembro de 2026 com `dom-casmurro` e um tópico claramente fictício. Nenhuma conta, credencial ou conteúdo real foi usado nos testes.

| Verificação no ambiente separado | Resultado |
| --- | --- |
| Auth com duas contas fictícias | Cadastro, sessão e troca entre os dois UIDs aprovados. |
| Avaliações pelo SDK oficial no navegador | Lote de publicação e edição do próprio texto aprovados. Segunda publicação do mesmo UID/livro e avaliação manual rejeitadas. |
| Tópico, respostas e privacidade | Discussão criada com sessão. Comentário e resposta válidos, terceiro nível recusado, edição/exclusão por outra conta recusada e leitura direta anônima do Fórum recusada. |
| Curtida, denúncia e campos protegidos | Curtida única e envio da denúncia aprovados. Segunda gravação da curtida, leitura da denúncia por quem denunciou, gravação arbitrária de contagem, autoatribuição de papel e escrita no Livro do Mês recusadas. |
| Leitura pública e agregação | Avaliação e contagem acessíveis a visitante. Listagem sem limite foi recusada. A interface exibiu 1 comentário na avaliação e 2 na discussão. |
| Live Server | Comunidade exibiu a avaliação e o Livro do Mês. O link abriu o tópico correto, onde foi possível mostrar o spoiler e abrir comentário e resposta. Busca sem correspondência exibiu estado vazio. Após sair, a URL direta da discussão exigiu sessão e o diálogo encaminhou ao login com retorno interno. |
| Índice de categorias | Criado para `discussions`, `category` crescente e `createdAt` decrescente. A primeira consulta foi recusada com `failed-precondition` durante a construção. Após o status Ativado, a consulta nativa passou, e o filtro Leitura do mês na interface retornou o tópico fictício. |

O roteiro temporário foi executado no navegador com o SDK oficial por CDN e removido da pasta. O projeto continua exclusivamente para validação. Os registros fictícios ficam disponíveis para conferir a interface. Os resultados da fase emulada acima são históricos; as linhas desta seção se referem ao Firestore separado.

## Revisão visual após a validação manual — 8 de dezembro de 2026

**Arquivos alterados:** `css/social-lpf.css`, `js/social-lpf.js`, `pages/Comunidade.html`, `pages/forum.html`, `pages/discussao.html`, `pages/nova-discussao.html`, `pages/avaliacao.html`, `pages/MinhaEstante.html`, `js/minha-estante.js`, `css/paginas-julio.css` e este relatório. O CSS acrescentado ao arquivo compartilhado está restrito ao modal da Estante. Os formulários de credenciais, as regras do Firestore, a Home, Planos, Leitura e os documentos legais não foram editados nesta rodada. Nenhuma dependência foi acrescentada.

- **Comunidade:** destaque mensal horizontal com capa do catálogo, descrição e links separados. Feed com autor e data, capa acompanhada de metadados, estrelas, spoiler, ações padronizadas e menu de opções.
- **Fórum:** card de bloqueio centralizado, busca com indicação de escopo, categorias selecionáveis, cartões compactos e lateral com Livro do Mês e regras. Discussão aberta com título em destaque, navegação de retorno e seção de comentários expandida por padrão, incluindo composição, contagem nativa e respostas encadeadas.
- **Formulários:** retorno contextual, painel central, pesquisa e prévia do livro, aviso de spoiler, confirmação de publicação e estrelas nativas navegáveis por teclado. A avaliação pública continua separada da privada e o texto privado somente preenche o formulário quando o usuário o abre pela Estante.
- **Estante e elementos comuns:** ordem das quatro ações do modal, campo de total bloqueado com cadeado e mensagens para total conhecido e ausente. Livros manuais continuam editáveis. O cabeçalho concentra login e logout, e o apelido tem controle contextual. Foi mantida uma ocorrência do aviso de telefones e CNPJ fictícios por página social.

As imagens enviadas foram usadas como referência principal para esta correção. Os frames Figma já consultados orientaram a hierarquia dos cartões e a composição em duas colunas da discussão. O Livro do Mês horizontal da Comunidade segue a proposta mais recente dos anexos. As capas vêm do cadastro do LPF, podendo diferir das edições ilustradas. A comparação foi de composição e hierarquia visual, sem validação de equivalência pixel a pixel.

| Verificação executada no Live Server | Resultado |
| --- | --- |
| Responsividade das cinco páginas sociais | 1440, 1024, 768 e 390 px verificados no navegador. Sem rolagem horizontal no roteiro, com duas colunas na discussão em 1440/1024 e uma coluna em 768/390. Inspeção por captura da Comunidade, Fórum, bloqueio, discussão aberta e dos dois formulários. |
| Sessão e permissões de interface | Senha incorreta rejeitada. Login válido retomou a discussão solicitada. Logout pelo cabeçalho devolveu a leitura pública da Comunidade; Fórum direto ficou bloqueado. Segundo UID não recebeu os livros privados do primeiro. |
| Avaliação pública e Estante | Seleção de livro e prévia, seleção de estrelas por clique e por setas, confirmação obrigatória, publicação, edição e exclusão de avaliação fictícia. O link removido mostrou estado vazio. O total de catálogo permaneceu em 404 diante do valor enviado 999, e o campo apareceu bloqueado com cadeado. O total manual foi alterado para 201 pela interface. Prefill de 4 estrelas e comentário privado sem confirmar publicação. A avaliação privada de 4 estrelas permaneceu após excluir a publicação de 5 estrelas. |
| Fórum e interações | Criação de discussão com categoria, livro associado e spoiler. Spoiler abriu sob ação do leitor. Curtida mudou para selecionada. O compartilhamento confirmou a cópia do link. Comentário e resposta foram enviados; a contagem nativa foi atualizada. Denúncia fictícia teve confirmação. |
| Falha de conexão | Com a rede do SDK Firestore desativada no roteiro temporário, a lista do Fórum ficou oculta e a página mostrou erro. Após reativar a rede, Tentar novamente restaurou a lista. |
| Integridade da entrega | A branch permaneceu na cópia independente. O roteiro temporário foi removido. O Firebase separado recebeu somente o conteúdo fictício necessário aos testes. |

As capturas foram inspecionadas durante a validação no navegador. Não foram exportadas como arquivos do repositório. O caso de catálogo sem total cadastrado ficou coberto pela implementação e pela validação anterior da lógica, mas não foi exercitado com um livro real do catálogo nesta rodada. O teste de 390 px usou viewport no navegador, sem aparelho físico. As regras e o limite de respostas permaneceram os mesmos da validação anterior. A integração de leitura segue aguardando o colega.

## Correções pontuais após a segunda validação visual

### Diagnóstico

- Na reprodução com uma discussão fictícia, a edição carregou o documento pelo ID. Antes da correção, Cancelar levava para a lista geral. O teste direto no servidor confirmou que o documento e o título original continuaram presentes também após F5. O caminho de edição não disparou gravação ou exclusão. A causa confirmada no código era a perda do contexto de navegação ao retornar à lista sujeita a busca e filtros. A exclusão persistente relatada não foi reproduzida.
- A seção de comentários antes consultava mensagens em uma lista única, posicionava respostas sem pai visível no nível principal e contava todos os documentos, inclusive os órfãos.

### Alterações

- `js/social-lpf.js`: Cancelar e Voltar retornam à discussão pelo ID. Um link de edição inexistente ou de outro autor não abre um formulário de criação. Salvar altera apenas os campos editáveis da discussão. A referência da discussão, seu autor, o identificador da thread, os comentários, as respostas e as curtidas são preservados.
- `js/social-lpf.js` e `firestore.rules`: comentários e respostas são consultados por pai. Excluir um comentário principal exige confirmação explícita e grava uma marca de remoção no mesmo lote. As respostas já gravadas ficam armazenadas, mas o Firestore nega leitura, consulta, edição e novas respostas para o pai removido. O ID de uma raiz removida não pode ser recriado. Raízes legadas existentes são aceitas e novas raízes usam um prefixo para impedir a recriação de IDs legados já ausentes. Excluir uma resposta individual preserva as demais. Os contadores somam apenas mensagens visíveis até o limite anterior de 50, exibido como `50+`.
- `js/social-lpf.js` e `firestore.rules`: denúncias ao próprio conteúdo foram bloqueadas na interface e no servidor, preservando a leitura restrita. A confirmação do envio depende da gravação. Compartilhamento confirma somente a cópia bem-sucedida e oferece um campo de texto quando o navegador a recusa.
- `js/social-lpf.js`, `css/social-lpf.css` e `js/social-retorno.js`: notificações reutilizáveis com ícone, anúncio acessível, fechamento manual e expiração de aproximadamente cinco segundos. Contadores do Fórum usam o link `#comentarios`. O destino recebe foco após a renderização, inclusive depois de F5 e quando o link passa pelo login. Participar leva ao começo da discussão.
- `css/social-lpf.css`, `pages/avaliacao.html` e `pages/nova-discussao.html`: ajustes pontuais de legibilidade, ações, estrelas e campos obrigatórios. O controle de apelido passou para o menu de perfil. Spoilers alternam Mostrar conteúdo e Ocultar conteúdo.

As regras foram publicadas exclusivamente no Firebase `lpf-social-validacao`, após autorização expressa. A produção e a hospedagem do site não foram alteradas. As respostas ocultas ainda ocupam armazenamento até eventual limpeza administrativa autorizada. As páginas de comentários são paginadas pelo ID e se ordenam por data dentro de cada página, sem criar novo índice. Nenhuma dependência foi adicionada.

### Testes executados

| Cenário no Live Server e no Firebase de testes | Resultado |
| --- | --- |
| Cancelar, Voltar, histórico do navegador e F5 | A discussão permaneceu no mesmo endereço e com o mesmo conteúdo no servidor. |
| Edição autorizada | O título foi atualizado, com preservação do ID, da thread, dos comentários, das respostas e da curtida. A notificação apareceu após a confirmação do servidor e aceitou fechamento manual. |
| Exclusão individual e cascata | De cinco mensagens para quatro ao excluir só uma resposta. Após adicionar outra resposta para montar o cenário de cascata, o cancelamento preservou as cinco. A exclusão confirmada do pai e de suas duas respostas deixou duas mensagens do ramo independente. A segunda conta recebeu negativa ao ler ou consultar uma resposta órfã, responder ao pai ausente ou tentar recriar o mesmo ID. |
| Denúncias e permissões | O servidor recusou autodenúncias de discussão, avaliação, comentário e resposta. A opção ficou ausente nos conteúdos próprios. A segunda conta não pôde excluir a discussão da primeira. A denúncia alheia exibiu a mensagem solicitada e não pôde ser lida pelo autor da denúncia. |
| Contador e autenticação | Links com dois e zero comentários abriram a seção correta. O título recebeu foco após carregamento e F5. O login pelo formulário preservou a âncora e entregou o foco ao título dos comentários. |
| Compartilhamento, perfil e spoiler | Cópia real confirmada no navegador em 390 px, com aviso visível e expiração automática. O menu abriu a edição do apelido fictício e o salvamento exibiu confirmação. O spoiler aberto exibiu Ocultar conteúdo e revelou o texto. |
| Falha do Firestore e recuperação | Com a rede do SDK desativada, a listagem protegida ficou oculta e apareceu o estado de falha. Tentar novamente, após reativar a rede, recuperou a listagem. |

A alternativa de cópia manual não foi acionada no teste, pois o navegador concedeu acesso à área de transferência. A leitura por tecnologia assistiva foi conferida na árvore de acessibilidade do navegador. O teste móvel foi feito por viewport, sem aparelho físico. Os arquivos temporários de verificação foram retirados da cópia.

## Ajustes preventivos para versionamento — 9 de dezembro de 2026

- Os formulários de avaliação e discussão declaram `method="post"`, com os controles inicialmente desabilitados no HTML. O módulo cancela o envio nativo e só habilita os controles após a autenticação, o preenchimento inicial e a instalação do manipulador Firebase. Logout e erro de autenticação voltam a bloquear o formulário. Os formulários sociais criados em JavaScript também usam POST e mantêm o cancelamento do envio nativo.
- `js/social-config.js` não contém a configuração Web do projeto de testes. Na origem local, lê opcionalmente `js/social-config.local.js`, que mantém a configuração anterior e está listado no `.gitignore`. Fora de loopback o arquivo sequer é solicitado. Sem uma configuração válida para a origem exata, o módulo social fica desabilitado e não inicializa o Firestore. A configuração Firebase anterior do restante do site permanece intacta. Na Minha Estante, a inicialização funciona mesmo se o carregamento opcional da configuração terminar depois de `DOMContentLoaded`.
- No Google Cloud, a Browser key do projeto `lpf-social-validacao` apareceu com restrição a 25 APIs, incluindo Cloud Firestore API, Identity Toolkit API e Token Service API. Em Restrições do aplicativo, o valor selecionado era Nenhum. A chave, a lista de APIs e as restrições por origem permaneceram como estavam. A chave do SDK Web identifica o projeto e as Security Rules continuam responsáveis pela autorização de dados. [Documentação do Firebase sobre chaves de API](https://firebase.google.com/docs/projects/api-keys)

| Teste no Live Server | Resultado |
| --- | --- |
| Visitante e logout | Os dois formulários ficaram desabilitados sem sessão. Um evento de envio foi cancelado. Após sair, o formulário aberto voltou ao estado bloqueado. |
| Publicações autenticadas | Uma avaliação e uma discussão fictícias foram gravadas no Firebase de testes pelo formulário e lidas de volta do servidor. As URLs de destino continham apenas os identificadores, sem os campos publicados. Os dois documentos fictícios foram removidos após a verificação. |
| Minha Estante | Perfil autenticado e listagem carregaram com a configuração local separada. |
| Ausência do arquivo local | Comunidade, Fórum, discussão, nova discussão e avaliação exibiram o aviso de indisponibilidade. Os formulários permaneceram desabilitados e nenhuma das cinco páginas carregou o SDK do Firestore. |
| Git | `git check-ignore` confirmou a exclusão do arquivo local, e `git diff --check` passou. A configuração local foi restaurada após o teste. |

Arquivos ajustados nesta rodada: `pages/avaliacao.html`, `pages/nova-discussao.html`, `js/social-lpf.js`, `css/social-lpf.css`, `js/social-config.js`, `js/minha-estante.js`, `.gitignore` e este relatório. O arquivo `js/social-config.local.js` é exclusivamente local. Não houve commit, push, merge, deploy, sincronização com a main nem alterações nas regras ou na produção.

## Curadoria demonstrativa, painéis e VLibras — 9 de dezembro de 2026

### Conteúdo e apresentação

A curadoria foi aplicada exclusivamente em `lpf-social-validacao`. Os perfis de demonstração usam Lia Bento, Caio Nobre e Maya Reis; a interface identifica esses perfis junto ao autor. Textos alheios ou de origem não confirmada foram preservados, mesmo quando começaram como uma publicação genérica. Foram substituídos em seus documentos os textos reconhecidos do tópico mensal, da avaliação original de Dom Casmurro, da avaliação demonstrativa de Alice e de comentários ou respostas antigos identificados no tópico mensal. Foram retirados tópicos anteriores comprovadamente produzidos pelos roteiros de teste. A discussão mensal manteve seu ID, seus vínculos e o registro `month/current`.

| Livro | Avaliação | Nota | Spoiler |
| --- | --- | --- | --- |
| Dom Casmurro | Um narrador que pede nossa confiança | 4 | Sim |
| O Pequeno Príncipe | A amizade precisa de tempo | 5 | Não |
| A Metamorfose | O trabalho continua à porta | 4 | Sim |
| Orgulho e Preconceito | O humor faz a história andar | 5 | Não |
| Alice no País das Maravilhas | Melhor ler um capítulo de cada vez | 3 | Não |
| A Hora da Estrela | O narrador me tirou da zona de conforto | 5 | Sim |

| Discussão | Categoria | Spoiler | Enfoque |
| --- | --- | --- | --- |
| Quem conta a história de Capitu? | Leitura do mês | Sim | Dom Casmurro, Otelo e as escolhas do narrador |
| O que ler depois de A Metamorfose? | Recomendações | Não | O absurdo e a diferença de tom em Kafka e Machado |
| Quando você mudou de opinião sobre Elizabeth? | Dúvidas literárias | Sim | A carta de Darcy e a revisão de um julgamento |
| O narrador atrapalha ou ajuda a ver Macabéa? | Dúvidas literárias | Não | As interrupções de Rodrigo e o espaço da personagem |
| Clube intergeracional: por onde começar? | Recomendações | Não | Uma leitura coletiva dos desenhos da jiboia |

Os cinco tópicos receberam conversas contextualizadas com comentário principal e resposta. Os painéis **Top Leitores do Mês** e **Livros mais comentados** são HTML estático. Têm três entradas, ícones e rótulos explícitos de ilustração. Os links de livros apontam para o catálogo. A coluna lateral fica abaixo das avaliações no celular e o Livro do Mês continua horizontal no desktop. A estrutura se apoia no frame Comunidade 3, cuja referência visual foi consultada na etapa anterior.

### VLibras por página

A ajuda comum carrega uma cópia das instruções públicas em um iframe com origem opaca, sem `allow-same-origin`, sem acesso ao formulário, ao armazenamento da origem, à autenticação ou ao Firestore. O script oficial roda só dentro desse quadro. Abrir diretamente o documento interno não ativa o script. O botão oficial fica na posição padrão à direita dentro da ajuda. O atalho nas páginas do LPF fica no fluxo da página, fora dos campos e sem sobrepor controles. [Integração oficial do VLibras](https://www.vlibras.gov.br/doc/widget/installation/webpageintegration.html)

| Página | Antes | Agora |
| --- | --- | --- |
| `index.html` | Script direto | Atalho para ajuda isolada |
| `pages/AdicionarLivro.html` | Script direto | Atalho isolado, fora do formulário |
| `pages/ApresentacaoLivro.html` | Script direto | Atalho para ajuda isolada |
| `pages/Descobrir.html` | Script direto | Atalho para ajuda isolada |
| `pages/MinhaEstante.html` | Script direto | Atalho isolado, sem acesso à estante |
| `pages/detalhes-livros.html` | Ausente | Atalho para ajuda isolada |
| `pages/login.html` | Ausente | Instruções isoladas, sem tradução integral do formulário |
| `pages/Cadastro.html` | Ausente | Instruções isoladas, sem tradução integral do formulário |
| `pages/RecuperarSenha.html` | Ausente | Instruções isoladas, sem tradução integral do formulário |
| `pages/Comunidade.html` | Ausente | Atalho para ajuda isolada, sem transferir avaliações |
| `pages/forum.html` | Ausente | Atalho para ajuda isolada, inclusive no estado de bloqueio |
| `pages/discussao.html` | Ausente | Atalho para ajuda isolada, sem transferir comentários |
| `pages/avaliacao.html` | Ausente | Atalho para ajuda isolada, fora do formulário |
| `pages/nova-discussao.html` | Ausente | Atalho para ajuda isolada, fora do formulário |
| `pages/planosdefidelidade.html` | Script direto | Levantamento apenas. Funcionamento do avatar não retestado |
| `pages/leitura.html` | Ausente | Levantamento apenas. Integração pendente com o responsável |
| `pages/PoliticaDePrivacidade.html` | Menção e link oficial, sem widget | Preservada |
| `pages/TermosDeUso.html` | Ausente | Preservada |
| `googlee67247a46b976077.html` | Ausente | Arquivo de verificação preservado |
| `pages/libras.html` | Não existia | Página pública com iframe e fallback em texto |
| `pages/libras-instrucoes.html` | Não existia | Instruções públicas e inicialização oficial somente no quadro isolado |

### Testes e arquivos

- Live Server com Firebase de validação: leitura das seis avaliações, identificação de perfis, renderização do destaque, painéis e indicadores ilustrativos no desktop e em 390 px. Conferi o empilhamento após as avaliações e a integridade do rodapé. As publicações foram confirmadas no servidor.
- Ajuda isolada: entrei por teclado, abri o widget com Enter no viewport de 390 px, selecionei instruções e observei o avatar e a reprodução no desktop e no mobile. Dentro do guia móvel, o painel do fornecedor cobre parte do texto enquanto aberto. O atalho na aplicação foi reposicionado para evitar sobreposição com seus controles. Não foi avaliada a fidelidade linguística dos sinais.
- Falha simulada do CDN: o carregamento externo foi bloqueado em uma página de teste temporária. O estado de indisponibilidade apareceu e o texto permaneceu acessível. Login, Cadastro, Recuperar senha e as rotas sociais foram conferidos no navegador quanto à presença do atalho e à ausência de widget direto.
- Foram alteradas as 14 páginas com atalhos listadas acima, além de `css/social-lpf.css`, `js/social-lpf.js` e este relatório. Foram criados `pages/libras.html`, `pages/libras-instrucoes.html`, `css/libras-lpf.css` e `js/libras-lpf.js`. Os arquivos temporários de curadoria e teste foram removidos.
- Regras, configuração local ignorada, produção, documentos legais, Planos e Leitura foram preservados nesta rodada. Nenhuma dependência nova, commit, push, merge ou deploy.

## 9 de dezembro de 2026 — Ajustes finais antes do versionamento

Esta rodada substitui a solução de acessibilidade isolada descrita no histórico acima.

- **VLibras.** As 14 páginas que tinham o atalho passaram a carregar diretamente o script oficial, uma vez por página, com a posição padrão à direita e o botão original azul. Foram removidos `pages/libras.html`, `pages/libras-instrucoes.html`, `css/libras-lpf.css` e `js/libras-lpf.js`. A integração oficial não exige inicialização manual nessa versão. [Documentação do VLibras](https://www.vlibras.gov.br/doc/widget/installation/webpageintegration.html)
- **Verificação no navegador.** O botão foi encontrado nas cinco páginas sociais e nas páginas de Login, Cadastro e Recuperar senha. No Login, Enter abriu o painel oficial. Na Comunidade, o avatar carregou e renderizou no painel. Os formulários de autenticação não foram submetidos ao widget durante os testes. A validação visual desta rodada foi em desktop. Planos mantém sua integração existente e Leitura fica pendente de alinhamento com o responsável.
- **Curtidas.** `js/social-lpf.js` identifica o botão compartilhado e `css/social-lpf.css` preenche o ícone existente em marrom LPF quando `aria-pressed` é verdadeiro. A mudança reutiliza o estado persistido no Firestore e a confirmação da operação. Nenhum contador público foi adicionado.
- **Verificação das curtidas.** Na avaliação, o teste confirmou contorno, preenchimento, recarga, troca de conta, remoção e preservação do estado durante falha de rede simulada. Na discussão oficial, confirmou curtir, recarregar, trocar de conta e remover em uma página online recarregada. A simulação de falha no Fórum expirou sem capturar a mensagem de erro esperada. O botão permaneceu preenchido durante a tentativa e a remoção foi concluída em uma página online. Após logout, a discussão direta exibiu o bloqueio e o feed público mostrou o coração com contorno e `aria-pressed=false`.
- **Curadoria demonstrativa.** No Firebase `lpf-social-validacao`, nove contas sintéticas criadas via Auth receberam UIDs distintos, totalizando 12 perfis com Lia Bento, Caio Nobre e Maya Reis. Mariana Costa e Gabriel Martins publicaram duas avaliações com notas e enfoques diferentes. Helena Duarte e Rafael Almeida abriram duas discussões. Beatriz Lima, Lucas Ribeiro, Isabela Rocha, Pedro Azevedo, Clara Mendes e Gabriel distribuíram cinco comentários e duas respostas. As gravações foram autenticadas por cada conta e foram adicionadas a registros demonstrativos. O ranking existente, os conteúdos anteriores e o ID da discussão oficial de Dom Casmurro foram preservados. O navegador exibiu a identificação de perfil demonstrativo.
- **Versionamento.** O roteiro temporário de curadoria e verificação foi removido. A configuração local continua ignorada no Git e a configuração versionável mantém o social desabilitado por padrão. Não houve alteração de regras, produção, Planos ou Leitura, nem dependências novas, commit, push, merge, deploy ou sincronização com a main.

## 9 de dezembro de 2026 — Integração da segunda missão com a main

- Integração em andamento na branch `feature/lpf-segunda-missao`. A segunda missão está em `c190657`, a base comum é `6eb7be7` e a revisão integrada é `a27611c`. O backup informado foi localizado. O commit de merge segue pendente.
- **Minha Estante.** Resolvi o conflito em `pages/MinhaEstante.html` combinando o botão e as animações do colega com o modal aprovado. Mantive a edição de livros manuais, o total canônico e seu cadeado em livros do catálogo, a nota e o comentário privados e o acesso voluntário ao formulário de publicação. O botão abre a prévia do colega somente quando a sessão está válida e o livro do catálogo pertence à estante e tem sinopse.
- **Detalhes do livro.** Resolvi o conflito em `pages/detalhes-livros.html` mantendo cabeçalho, rodapé, aviso sobre contatos e CNPJ fictícios, controles e um carregamento do VLibras oficial. Corrigi caminhos relativos e carreguei o leitor e o perfil como módulos. O leitor usa a autenticação efetiva e lê e salva pela API da Estante, com o mesmo isolamento por UID e projeto. O zero é exibido como zero. O total desconhecido aparece como traço e fica sem percentual. A confirmação só aparece após a API retornar sucesso. As chaves legadas compartilhadas ficam sem importação. A sinopse é identificada como prévia, o download fica indisponível e os controles locais de avaliação e comentário não publicam na Comunidade. Os arquivos da página separada `leitura.html` e de Planos coincidem com os da revisão integrada.
- **Testado no navegador com Live Server na porta 5502.** Com duas contas de validação e dados temporários locais, confirmei o bloqueio para livro manual e a edição do total manual, o total canônico de 404 para a edição de Dom Casmurro com cadeado, o link de publicação voluntária, a abertura da prévia pelo card com zero páginas, avanço para uma página, persistência após recarga, retorno à Estante preservando progresso, nota e comentário, alternância entre os dois UIDs e bloqueio após logout. Os dados locais que existiam antes do teste foram restaurados. A Comunidade exibiu o feed demonstrativo para visitante, o acesso direto ao Fórum apresentou o bloqueio e o botão original do VLibras reabriu o painel com Enter. A consulta ao console durante a integração e na verificação do Fórum não retornou erros.
- **Verificação estática e limites da rodada.** Simulei a resolução dos 15 caminhos locais da página de detalhes sob `/ProaTrabalhoFinal/` e conferi a existência dos arquivos. Conferi a ausência de referências a `css/style.css` nas duas páginas integradas. A navegação em navegador foi feita na raiz do Live Server. Curtidas, comentários e respostas não foram gravados novamente nesta rodada, preservando os dados demonstrativos. O social permanece desabilitado por padrão e `js/social-config.local.js` continua ignorado. As regras e a produção foram preservadas.
- **Git.** Os dois conflitos foram marcados explicitamente com `git add` por arquivo. `git diff --name-only --diff-filter=U` e `git diff --check` não apontaram problemas. `git diff --cached --check` apontou linhas vazias finais já presentes nos três arquivos de Planos recebidos da main. Esses arquivos foram mantidos integralmente. A configuração temporária de porta foi revertida no arquivo de trabalho e o stash do Live Server foi preservado. Sem push, deploy, PR ou commit de merge.
