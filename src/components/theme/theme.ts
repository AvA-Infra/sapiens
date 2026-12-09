/** Chave do localStorage onde o tema escolhido fica salvo ("light" | "dark"). Sem valor = tema claro. */
export const THEME_STORAGE_KEY = "sapiens-theme";

/**
 * Roda no <head>, ANTES da primeira pintura (sem "flash" do tema errado).
 * 1) Tema: o claro é o padrão. Só fica escuro se a pessoa escolheu no botão sol/lua.
 * 2) Classe "js": as entradas ao rolar só escondem o conteúdo quando o JavaScript está ativo.
 * 3) data-intro="play": na home, na primeira visita da sessão (ou com ?intro=1), a entrada animada cobre a
 *    página desde a primeira pintura, sem mostrar a home por um instante antes.
 * 4) Classe "lite": aparelho fraco (pouca memória ou poucos núcleos) ou economia de dados.
 *    Desliga os efeitos pesados (aurora animada, rolagem suave, feed animado).
 */
/** Curso escolhido na entrada (biomedicas | exatas | humanas). A luz difusa do fundo toma a cor dele. */
export const COURSE_STORAGE_KEY = "sapiens-curso";

export const themeScript = `(function(){var d=document.documentElement;d.classList.add("js");var t=null;try{t=localStorage.getItem(${JSON.stringify(COURSE_STORAGE_KEY)})}catch(e){}if(t)d.setAttribute("data-glow",t);if(location.pathname==="/"){var s=null;try{s=sessionStorage.getItem("sapiens-intro")}catch(e){}if(location.search.indexOf("intro=1")>-1||!s)d.setAttribute("data-intro","play")}var n=navigator,c=n.connection;if((n.deviceMemory&&n.deviceMemory<4)||(n.hardwareConcurrency&&n.hardwareConcurrency<4)||(c&&c.saveData))d.classList.add("lite")})();`;
