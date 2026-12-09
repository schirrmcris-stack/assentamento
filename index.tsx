import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Assentamento — jogo de estratégia" },
      {
        name: "description",
        content: "Erga seu assentamento, convoque camaradas e colete sucata no mapa.",
      },
      { property: "og:title", content: "Assentamento — jogo de estratégia" },
      {
        property: "og:description",
        content: "Erga seu assentamento, convoque camaradas e colete sucata no mapa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// The game is a self-contained page in public/assentamento.html.
function Index() {
  return (
    <iframe
      src="/assentamento.html"
      title="Assentamento"
      className="fixed inset-0 h-full w-full border-0"
    />
  );
}
