# Resposta a incidentes de segurança com dados pessoais (proposta)

Um incidente é qualquer acesso, perda, vazamento ou alteração indevida de dados pessoais do AMAR (ex.: token vazado, banco exposto, envio de dados a destinatário errado).

## 1. Primeiras horas
1. **Conter**: revogar o token do usuário "AMAR App" no Directus (e gerar outro), tirar o site do ar se necessário (Coolify → Stop) e preservar os logs.
2. **Avisar** imediatamente o encarregado de dados e a chefia da Sermulher. **[VALIDAR: nomes e telefones]**
3. **Registrar**: data e hora da descoberta, o que aconteceu, quais dados e quantas pessoas.

## 2. Avaliar
- Quais dados foram expostos (áudio, nome, telefone, CPF)? De quantas pessoas?
- Há risco relevante às pessoas? Neste público, **vazamento de nome, telefone ou voz pode expor mulheres em situação de violência**: tratar como risco **alto** por padrão.
- Revisar `directus_activity` (log de acessos do Directus) a partir da data provável do incidente.

## 3. Comunicar
Se houver risco ou dano relevante, a LGPD (art. 48) exige comunicar a **ANPD** e as **pessoas afetadas**, em prazo razoável. Conferir o prazo da regulamentação da ANPD em vigor **[VALIDAR — historicamente 3 dias úteis]**. O comunicado deve dizer: o que ocorreu, quais dados, riscos, medidas tomadas e o contato do encarregado. A comunicação é feita pelo encarregado e pela PGM, não pela equipe técnica.

## 4. Corrigir e aprender
- Corrigir a causa (ex.: permissão excessiva, token em código).
- Rotacionar todos os segredos possivelmente expostos (Directus, chaves de API).
- Atualizar este plano e o RIPD.

## Contatos
| Papel | Nome | Contato |
|---|---|---|
| Encarregado de dados | [VALIDAR] | [VALIDAR] |
| Responsável técnico | [VALIDAR] | [VALIDAR] |
| Procuradoria (PGM) | [VALIDAR] | [VALIDAR] |
