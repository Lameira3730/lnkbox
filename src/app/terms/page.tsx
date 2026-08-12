import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = {
  title: "Terms of Service — LnkBox",
  description: "Termos de utilização do serviço LnkBox.",
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-stone-100 dark:bg-stone-950">
      <SiteHeader />
      <div className="mx-auto w-full max-w-5xl px-6 py-12">
        <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
          Legal
        </p>
        <h1 className="mt-2 font-serif text-4xl text-stone-900 dark:text-stone-100">
          Terms of Service
        </h1>
        <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
          Última revisão: [DATA]
        </p>

        <div className="mt-8 flex flex-col gap-8">
          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              1. Aceitação dos Termos
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              Ao aceder ou utilizar o serviço LnkBox (o &ldquo;Serviço&rdquo;),
              o utilizador concorda ficar vinculado a estes Termos de
              Utilização. Se não concordar com qualquer parte destes Termos,
              não deve utilizar o Serviço.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              2. O Serviço
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              O LnkBox é uma plataforma que permite criar, personalizar e
              partilhar perfis e CVs web interativos através de uma página
              pública. O Serviço é fornecido &ldquo;tal como está&rdquo; e
              &ldquo;tal como disponível&rdquo;, sem garantias de qualquer
              natureza, expressas ou implícitas.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              3. Conta
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              A criação de perfis requer uma conta, podendo a autenticação ser
              feita por magic link (e-mail), GitHub ou Google. O utilizador é
              responsável por manter a confidencialidade das suas credenciais e
              por toda a atividade ocorrida na sua conta. Deve notificar
              [NOME] de qualquer utilização não autorizada através de [EMAIL].
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              4. Conteúdo do Utilizador
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              O utilizador é o único responsável pelo conteúdo que publica
              através do Serviço (incluindo dados pessoais, fotografias,
              experiências profissionais e ligações). Ao publicar conteúdo,
              declara que tem o direito de o fazer e que o mesmo não viola a
              lei, direitos de terceiros ou estes Termos.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              5. Pagamentos e Subscrições
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              Os pagamentos são processados pela Paddle, entidade responsável
              pela cobrança. Os planos Pro (subscrição mensal e licença
              vitalícia) e os respetivos preços são
              apresentados na página de preços do Serviço. Os preços podem ser
              alterados mediante aviso prévio; as alterações não afetam os
              períodos já pagos. As subscrições mensais renovam automaticamente
              até serem canceladas pelo utilizador junto da Paddle.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              6. Conduta Proibida
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              O utilizador compromete-se a não: (i) utilizar o Serviço para fins
              ilegais ou fraudulentos; (ii) tentar aceder a contas ou sistemas
              de terceiros sem autorização; (iii) automatizar a criação de
              visualizações ou de outro modo sobrecarregar ou interferir com a
              infraestrutura do Serviço; (iv) reproduzir, revender ou explorar
              comercialmente o Serviço sem autorização prévia por escrito de
              [NOME]. O incumprimento pode levar à suspensão ou eliminação da
              conta.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              7. Propriedade Intelectual
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              O Serviço, incluindo o seu software, design, textos e marcas,
              pertence a [NOME] ou aos seus licenciantes. O utilizador mantém a
              propriedade do conteúdo que publica e concede ao LnkBox uma
              licença limitada para o alojar e disponibilizar na página pública,
              exclusivamente para a prestação do Serviço.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              8. Limitação de Responsabilidade
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              Na máxima extensão permitida pela lei aplicável, [NOME] não será
              responsável por danos indiretos, incidentais, especiais ou
              consequenciais, nem por perda de dados ou lucros cessantes,
              resultantes da utilização ou da impossibilidade de utilizar o
              Serviço.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              9. Cancelamento e Reembolsos
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              O utilizador pode eliminar a sua conta e cancelar a subscrição
              mensal a qualquer momento. Os reembolsos são tratados em
              conformidade com a política da Paddle e com o direito de
              livre resolução previsto na lei portuguesa e da União Europeia,
              quando aplicável.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              10. Alterações aos Termos
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              Estes Termos podem ser atualizados periodicamente. A versão em
              vigor será sempre publicada nesta página, com a respetiva data de
              revisão. A continuação da utilização do Serviço após a publicação
              de alterações constitui aceitação das mesmas.
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              11. Lei Aplicável
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              Estes Termos são regidos pela lei portuguesa. Sem prejuízo das
              normas imperativas de proteção do consumidor, qualquer litígio
              decorrente destes Termos será submetido aos tribunais da comarca
              de [CIDADE].
            </p>
          </section>

          <section>
            <h2 className="font-serif text-xl text-stone-900 dark:text-stone-100">
              12. Contactos
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
              Para questões relativas a estes Termos, contacte [NOME] através
              de [EMAIL].
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
