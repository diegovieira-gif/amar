// Aviso de privacidade do AMAR, exibido no próprio app (formulário do Sonho e página Termos e Privacidade).
// Texto em linguagem simples. Deve ser revisado pela área jurídica / encarregado de dados da Sermulher.

export const AVISO_PRIVACIDADE_VERSAO = "2026-12-01";

export default function AvisoPrivacidade({ compacto = false }: { compacto?: boolean }) {
  return (
    <div className={`flex flex-col ${compacto ? "gap-2 text-xs" : "gap-3 text-sm"} leading-relaxed`}>
      <p>
        <strong>Quem cuida dos seus dados:</strong> a Secretaria Municipal do Respeito às Políticas para as
        Mulheres (Sermulher), da Prefeitura de Aracaju.
      </p>
      <p>
        <strong>O que coletamos:</strong> no envio do seu sonho, a gravação de voz, seu nome, telefone e CPF.
        Nas demais telas o app não pede dados pessoais.
      </p>
      <p>
        <strong>Para quê:</strong> conhecer o seu sonho e entrar em contato com você para orientar e encaminhar
        aos serviços e programas da Sermulher. O CPF serve para identificar você nos atendimentos.
      </p>
      <p>
        <strong>Quem acessa:</strong> apenas a equipe da Sermulher autorizada. Seus dados não são vendidos nem
        compartilhados para fins comerciais.
      </p>
      <p>
        <strong>Por quanto tempo:</strong> enquanto forem necessários para o atendimento, ou até você pedir a
        exclusão.
      </p>
      <p>
        <strong>Seus direitos (LGPD):</strong> você pode pedir para ver, corrigir ou apagar seus dados e retirar
        esta autorização a qualquer momento, procurando a Sermulher pelos canais oficiais de atendimento.
      </p>
      {!compacto && (
        <p>
          <strong>Conteúdo de terceiros:</strong> algumas telas mostram publicações do Instagram e mapas do Google.
          Ao abrir essas telas, esses serviços podem receber dados técnicos do seu aparelho (como o endereço IP).
        </p>
      )}
    </div>
  );
}
