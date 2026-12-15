import { analisar, parseTexto, type Relatorio } from "./profiler.ts";

// Demo determinística e offline (mesmo conteúdo de exemplo/perfil.txt).
export const perfilDemo = `# pilha;de;funcoes amostras tempo_ms mem_kb
main;servirHttp;rotear;consultarBanco 420 840 12288
main;servirHttp;rotear;renderizarTemplate 180 270 40960
main;servirHttp;rotear;serializarJson 150 150 8192
main;servirHttp;autenticar;verificarHash 90 270 1024
main;servirHttp;rotear;consultarBanco;montarQuery 60 60 2048
main;worker;processarFila;redimensionarImagem 70 350 65536
main;worker;processarFila;enviarEmail 30 60 2048
`;

export function demo(): Relatorio {
  return analisar(parseTexto(perfilDemo));
}
