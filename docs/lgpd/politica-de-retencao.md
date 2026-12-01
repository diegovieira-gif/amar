# Política de retenção de dados do AMAR (proposta)

Prazos propostos. **[VALIDAR]** com o encarregado e a PGM, e conforme a tabela de temporalidade documental da Prefeitura.

| Dado | Prazo proposto | Depois do prazo |
|---|---|---|
| Registro do sonho (nome, telefone, CPF) | 12 meses após o último contato com a titular, ou imediatamente a pedido dela | Apagar o registro |
| Áudio do sonho | Mesmo prazo do registro | Apagar o arquivo (`directus_files`) junto com o registro |
| Se o sonho virou atendimento no SIGMA | Segue a retenção do prontuário/atendimento no SIGMA | O dado do AMAR é apagado; o do SIGMA segue a regra do atendimento |
| Contador de limite de envios (IP) | 1 hora, só em memória | Descartado automaticamente |
| Logs do servidor/proxy | [VALIDAR: ex. 6 meses] | Rotação automática |
| Backups do Directus | [VALIDAR: ex. 30 dias] | Sobrescritos pela rotação |

## Como apagar (procedimento)
1. No Directus, abrir `amar_sonhos` e localizar o registro (por telefone ou data).
2. Anotar o arquivo em `audio`, apagar o registro e depois o arquivo na *Biblioteca de arquivos*.
3. Registrar a exclusão (data, quem pediu, quem executou) em local controlado, **sem repetir os dados pessoais apagados**.
4. Responder à titular confirmando.

## Rotina periódica
Uma vez por mês, a equipe da Sermulher lista os registros de `amar_sonhos` mais antigos que o prazo e os apaga. **[VALIDAR: responsável]**
