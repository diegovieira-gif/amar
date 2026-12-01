# RIPD — Formulário "Sonho" do AMAR (rascunho)

**Controlador:** Secretaria Municipal do Respeito às Políticas para as Mulheres (Sermulher), Prefeitura de Aracaju.
**Encarregado (DPO):** [VALIDAR: nome e contato]
**Versão:** 1 — 01/12/2026

## 1. O tratamento
A usuária grava um áudio de até 60 s contando o seu "sonho" e informa nome, telefone e CPF. A Sermulher usa esses dados para entrar em contato e encaminhá-la aos serviços da rede.

| Dado | Origem | Onde fica | Quem acessa |
|---|---|---|---|
| Áudio (voz) | Titular | Arquivo no Directus (`directus_files`) | Equipe autorizada da Sermulher |
| Nome | Titular | `amar_sonhos` (Directus) | idem |
| Telefone | Titular | `amar_sonhos` | idem |
| CPF | Titular | `amar_sonhos` | idem |
| IP (técnico) | Automático | Memória do servidor, por até 1 hora (limite de envios); logs do proxy | Equipe de TI |

Operadores: Prefeitura/TI (hospedagem em servidor próprio, rede interna). **Não há transferência internacional** no formulário. O embed do Instagram (Meta) e as fontes/ícones do Google só recebem dados técnicos do aparelho; o Instagram agora só carrega após um toque da usuária.

## 2. Base legal e finalidade
- Finalidade: acolher e orientar mulheres, encaminhando-as a serviços públicos.
- Base legal sugerida: **execução de políticas públicas (LGPD art. 7º, III e art. 23)**. **[VALIDAR com a PGM]** — se a PGM preferir, usar também **consentimento (art. 7º, I)**, que hoje é coletado por caixa de seleção específica antes do envio.
- Necessidade: nome e telefone são necessários para o contato. O **CPF** é discutível (princípio da necessidade, art. 6º, III). **[VALIDAR: manter, tornar opcional ou remover]**.

## 3. Dados sensíveis?
O áudio é voz, mas **não é usado para identificar a pessoa** (sem reconhecimento biométrico), então em princípio não é biométrico. O conteúdo do que a mulher diz pode revelar situação de violência ou saúde, o que pode tornar o tratamento **sensível na prática**. Tratar como sensível (acesso restrito, descarte rápido). **[VALIDAR]**

## 4. Riscos e medidas

| Risco | Gravidade | Medida atual | Medida adicional |
|---|---|---|---|
| Vazamento de dados de mulheres em situação de violência (risco à integridade física) | Alta | Token de acesso mínimo do app (só cria sonhos e lê conteúdo público); sem acesso às coleções do SIGMA; HTTPS no site | Rotação periódica do token; revisar permissões da role Public no Directus; alerta de acesso anormal |
| Acesso indevido por agressor ao aparelho da usuária | Alta | Nenhum dado fica salvo no aparelho; o app não guarda histórico de envios | Considerar nome neutro do app instalado e botão de "saída rápida" |
| Envio de dados de terceiros (CPF de outra pessoa) | Média | Validação do CPF; consentimento declarado | Confirmar identidade no contato |
| Abuso do formulário (spam, arquivos maliciosos) | Média | Limite de 5 envios/h por IP, campo isca, só áudio até 3 MB | CAPTCHA, se houver abuso |
| Retenção além do necessário | Média | — | Política de retenção e rotina de descarte (ver `politica-de-retencao.md`) |
| Dados em backup do Directus | Média | — | Incluir os backups na política de retenção |
| Falta de transparência | Média | Aviso de privacidade no formulário | Aviso revisado pelo encarregado |

## 5. Direitos dos titulares (art. 18)
Canal: [VALIDAR: e-mail/telefone do encarregado]. Pedidos de acesso, correção, exclusão e revogação são atendidos pela Sermulher; a exclusão remove o registro em `amar_sonhos` **e** o arquivo de áudio em `directus_files`.

## 6. Parecer
[VALIDAR: encarregado e PGM] — Aprovado / Aprovado com ressalvas / Reprovado.
