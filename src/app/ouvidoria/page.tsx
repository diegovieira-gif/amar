
export const metadata = {
  title: "Ouvidoria",
  description: "Fale com a Ouvidoria da Sermulher.",
};

export default function OuvidoriaPage() {
  return (
    <main className="relative flex flex-1 flex-col pt-16 pb-20">
      <iframe
        src="https://sosmulher-sermulher.aracaju.se.gov.br/"
        title="Assistente SERMULHER Aracaju"
        className="w-full h-full border-none flex-1"
        allow="microphone; camera"
      />
    </main>
  );
}
