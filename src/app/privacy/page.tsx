import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Privacy Policy — LnkBox",
  description: "Política de Privacidade do serviço LnkBox.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-stone-100 dark:bg-stone-950">
      <SiteHeader />
      <div className="mx-auto w-full max-w-5xl px-6 py-12">
        <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
          Legal
        </p>
        <h1 className="mt-2 font-serif text-4xl text-stone-900 dark:text-stone-100">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
          Última revisão: [DATA]
        </p>

        <div className="mt-8 flex flex-col gap-8">
          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              1. Responsável pelo Tratamento
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              O serviço LnkBox é operado por [NOME], com sede em [MORADA],
              contactável através de [EMAIL]. Para efeitos do Regulamento
              Geral sobre a Proteção de Dados (RGPD), [NOME] é o responsável
              pelo tratamento dos dados pessoais recolhidos através do Serviço.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              2. Dados que Recolhemos
            </h2>
            <div className="mt-2 flex flex-col gap-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              <p>
                <span className="font-medium">Dados de conta:</span> nome,
                endereço de e-mail e fornecedor de autenticação (magic link,
                GitHub ou Google). São necessários para criar e gerir a conta.
              </p>
              <p>
                <span className="font-medium">Conteúdo do perfil/CV:</span> os
                dados que o utilizador introduz no editor, incluindo
                informações pessoais, fotografia, experiência profissional,
                formação, competências, projetos e ligações.
              </p>
              <p>
                <span className="font-medium">Dados de visitas (anonimizados):</span>{" "}
                por cada visita à página pública de um perfil, registamos um
                hash criptográfico irreversível do endereço IP (o IP em claro
                nunca é armazenado), o agente do utilizador (tipo de navegador
                e dispositivo), a cidade e o país aproximados (obtidos através
                do serviço ipwho.is) e o tipo de dispositivo.
              </p>
              <p>
                <span className="font-medium">Dados de pagamento:</span>{" "}
                processados integralmente pela Paddle. O LnkBox não recebe nem
                armazena dados de cartões de pagamento.
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              3. Finalidades e Bases Legais
            </h2>
            <div className="mt-2 flex flex-col gap-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              <p>
                <span className="font-medium">Prestação do serviço:</span>{" "}
                criação de conta, edição e publicação de perfis — execução do
                contrato (art. 6.º/1-b RGPD).
              </p>
              <p>
                <span className="font-medium">Segurança e análise de tráfego:</span>{" "}
                contagem de visualizações, prevenção de spam e abuso — interesse
                legítimo (art. 6.º/1-f RGPD).
              </p>
              <p>
                <span className="font-medium">Comunicações transacionais:</span>{" "}
                envio de e-mails de autenticação e confirmações — execução do
                contrato ou interesse legítimo.
              </p>
              <p>
                <span className="font-medium">Obrigações legais:</span>{" "}
                faturação e retenções exigidas por lei (art. 6.º/1-c RGPD).
              </p>
              <p>
                <span className="font-medium">Consentimento:</span> quando
                aplicável (art. 6.º/1-a RGPD), por exemplo para comunicações de
                marketing, e que pode ser retirado a qualquer momento.
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              4. Partilha com Terceiros
            </h2>
            <div className="mt-2 flex flex-col gap-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              <p>
                <span className="font-medium">Supabase:</span> base de dados,
                autenticação e armazenamento de ficheiros.
              </p>
              <p>
                <span className="font-medium">Vercel:</span> alojamento da
                aplicação web.
              </p>
              <p>
                <span className="font-medium">Resend:</span> envio de e-mails
                transacionais (magic links).
              </p>
              <p>
                <span className="font-medium">Paddle:</span> processamento de
                pagamentos e subscrições.
              </p>
              <p>
                <span className="font-medium">ipwho.is:</span> geolocalização
                aproximada das visitas (apenas o endereço IP é transmitido ao
                serviço e não é armazenado pelo LnkBox).
              </p>
              <p>
                Estes fornecedores atuam como subcontratantes e tratam os dados
                apenas de acordo com as nossas instruções e nos termos das suas
                políticas de privacidade aplicáveis.
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              5. Retenção
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              Os dados de conta e do perfil são mantidos enquanto a conta
              existir. As visualizações anonimizadas são mantidas por um período
              máximo de 24 meses. A eliminação da conta apaga os respetivos
              dados do perfil e interrompe a recolha de novas visualizações.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              6. Direitos do Titular dos Dados
            </h2>
            <div className="mt-2 flex flex-col gap-3 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              <p>
                Nos termos do RGPD, o utilizador pode, a qualquer momento,
                exercer os direitos de acesso, retificação, apagamento
                (&ldquo;direito a ser esquecido&rdquo;), limitação do
                tratamento, portabilidade e oposição, contactando [EMAIL].
              </p>
              <p>
                O utilizador tem ainda o direito de apresentar uma reclamação
                junto da autoridade de controlo competente, em Portugal a CNPD
                (www.cnpd.pt).
              </p>
            </div>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              7. Cookies e Armazenamento Local
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              O Serviço utiliza armazenamento local do navegador (localStorage)
              para guardar a preferência de tema (claro/escuro) e a sessão de
              autenticação. Não utilizamos cookies de publicidade, de rastreio
              de terceiros nem perfis de comportamento.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              8. Transferências Internacionais
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              Quando os dados são transferidos para fora do Espaço Económico
              Europeu (por exemplo, para fornecedores com infraestrutura nos
              Estados Unidos), as transferências são efetuadas com base em
              cláusulas contratuais-tipo ou em decisões de adequação da
              Comissão Europeia.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              9. Segurança
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              O Serviço protege os dados com transporte encriptado (HTTPS/TLS),
              políticas de segurança rigorosas (CSP, HSTS), controlo de acesso
              ao nível da base de dados (RLS), hashing dos endereços IP e
              limitação de pedidos contra abuso. Não obstante, nenhuma
              transmissão ou armazenamento de dados é totalmente infalível.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              10. Contactos
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              Para qualquer questão relativa à proteção de dados, contacte
              [NOME] através de [EMAIL]. Última revisão: [DATA].
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
