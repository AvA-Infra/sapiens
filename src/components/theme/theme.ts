/** Chave do localStorage onde o tema escolhido fica salvo ("light" | "dark"). Sem valor = tema claro. */
export const THEME_STORAGE_KEY = "sapiens-theme";

/** Curso escolhido na entrada (legado; não é mais usado no site). */
export const COURSE_STORAGE_KEY = "sapiens-curso";

/** Rotas da plataforma, onde o tema escuro pode valer. */
export const PLATFORM_PATH = /^\/(aluno|painel)(\/|$)/;

/**
 * Roda no <head>, ANTES da primeira pintura (sem "flash" do tema errado).
 * 1) Tema: o site público é SEMPRE claro. O escuro só vale dentro da plataforma (/aluno, /painel), e só se a
 *    pessoa escolheu no botão sol/lua de lá. Navegando de volta ao site, a moldura da plataforma tira a classe.
 * 2) Classe "lite": aparelho fraco (pouca memória ou poucos núcleos) ou economia de dados.
 */
export const themeScript = `(function(){var d=document.documentElement;var t=null;try{t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}d.classList.toggle("dark",t==="dark"&&${PLATFORM_PATH.toString()}.test(location.pathname));var n=navigator,c=n.connection;if((n.deviceMemory&&n.deviceMemory<4)||(n.hardwareConcurrency&&n.hardwareConcurrency<4)||(c&&c.saveData))d.classList.add("lite")})();`;
