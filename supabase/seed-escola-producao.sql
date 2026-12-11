-- VERSÃO PARA PRODUÇÃO de seed-escola.sql (derivada dele; se o seed mudar, refaça esta também).
-- Diferenças em relação ao seed-escola.sql:
--   * nada que já existe é sobrescrito: on conflict do nothing em tudo (o curso biomedicas e o que
--     já estiver no banco ficam como estão; o seed só acrescenta o que falta);
--   * cursos novos entram com published = false e as aulas também: publique pelo admin quando
--     houver conteúdo e vídeo;
--   * planos entram com active = false (preços de EXEMPLO ficam invisíveis para alunos e visitantes).
-- Os depoimentos não estão no banco: vêm de src/config/courses.ts (sample: true = escondidos).
-- Rode depois de supabase/migrations/0003_escola.sql. Pode rodar mais de uma vez.
begin;

-- Biomédicas
insert into public.courses (id, slug, title, description, tagline, color, position, published) values (md5('sapiens:biomedicas')::uuid, 'biomedicas', 'Biomédicas', 'Biologia, Química e Física com a profundidade que as federais cobram, organizadas aula por aula para quem disputa as notas de corte mais altas do país.', 'Medicina, Odontologia, Enfermagem e toda a área da saúde.', '#4fd8c4', 0, false)
  on conflict (slug) do nothing;
insert into public.plans (id, course_id, code, name, months, monthly_cents, includes, recommended, active) values (md5('sapiens:biomedicas:mensal')::uuid, (select id from public.courses where slug = 'biomedicas'), 'mensal', 'Mensal', 1, 18990, array['Todas as videoaulas do curso', 'Material em PDF', 'Exercícios com correção na hora']::text[], false, false)
  on conflict (course_id, code) do nothing;
insert into public.plans (id, course_id, code, name, months, monthly_cents, includes, recommended, active) values (md5('sapiens:biomedicas:semestral')::uuid, (select id from public.courses where slug = 'biomedicas'), 'semestral', 'Semestral', 6, 14990, array['Tudo do mensal', 'Simulados mensais', 'Certificado de horas']::text[], true, false)
  on conflict (course_id, code) do nothing;
insert into public.plans (id, course_id, code, name, months, monthly_cents, includes, recommended, active) values (md5('sapiens:biomedicas:anual')::uuid, (select id from public.courses where slug = 'biomedicas'), 'anual', 'Anual', 12, 11990, array['Tudo do semestral', 'Correção de 2 redações por mês', 'Plano de estudos até o ENEM']::text[], false, false)
  on conflict (course_id, code) do nothing;
insert into public.subjects (id, course_id, title, position) values (md5('sapiens:bio-biologia')::uuid, (select id from public.courses where slug = 'biomedicas'), 'Biologia', 0)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:bio-citologia')::uuid, (select id from public.courses where slug = 'biomedicas'), md5('sapiens:bio-biologia')::uuid, 'Citologia: a célula por dentro', 0)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-cit-b1')::uuid, md5('sapiens:bio-citologia')::uuid, 'Em qual organela ocorre o ciclo de Krebs?', '[{"id":"a","text":"Citosol"},{"id":"b","text":"Matriz mitocondrial"},{"id":"c","text":"Complexo golgiense"},{"id":"d","text":"Lisossomo"}]'::jsonb, 'b', 'A glicólise ocorre no citosol; o ciclo de Krebs, na matriz mitocondrial; a cadeia respiratória, nas cristas da membrana interna da mitocôndria.', 0)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-cit-b2')::uuid, md5('sapiens:bio-citologia')::uuid, 'Proteínas destinadas à exportação são produzidas principalmente em ribossomos:', '[{"id":"a","text":"livres no citosol"},{"id":"b","text":"aderidos ao retículo endoplasmático rugoso"},{"id":"c","text":"do interior do núcleo"},{"id":"d","text":"dos lisossomos"}]'::jsonb, 'b', 'Ribossomos do RER sintetizam proteínas que seguem para o Golgi, são empacotadas em vesículas e saem da célula por exocitose.', 1)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l1')::uuid, md5('sapiens:bio-citologia')::uuid, 'Membrana plasmática e transportes', 'Mosaico fluido, difusão, osmose e bomba de sódio e potássio: o assunto que abre a prova de Biologia de quase toda federal.', 0, 1920, true, false)
  on conflict (id) do nothing;
insert into public.exercises (id, lesson_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-l1-q1')::uuid, md5('sapiens:bio-l1')::uuid, 'Hemácias colocadas em uma solução hipertônica de NaCl tendem a:', '[{"id":"a","text":"inchar e romper, por entrada de água"},{"id":"b","text":"murchar, por saída de água por osmose"},{"id":"c","text":"manter o volume, pois a membrana é impermeável à água"},{"id":"d","text":"absorver NaCl por transporte ativo até o equilíbrio"}]'::jsonb, 'b', 'Em meio hipertônico, a concentração de soluto fora é maior. A água sai da célula por osmose e a hemácia murcha (crenação). O rompimento acontece no caso oposto, em meio hipotônico.', 0)
  on conflict (id) do nothing;
insert into public.exercises (id, lesson_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-l1-q2')::uuid, md5('sapiens:bio-l1')::uuid, 'A bomba de sódio e potássio é um exemplo de:', '[{"id":"a","text":"difusão simples"},{"id":"b","text":"difusão facilitada por canais"},{"id":"c","text":"transporte ativo, com gasto de ATP"},{"id":"d","text":"endocitose mediada por receptor"}]'::jsonb, 'c', 'Ela move 3 Na⁺ para fora e 2 K⁺ para dentro contra o gradiente de concentração, por isso gasta ATP. É transporte ativo primário.', 1)
  on conflict (id) do nothing;
insert into public.exercises (id, lesson_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-l1-q3')::uuid, md5('sapiens:bio-l1')::uuid, 'Qual componente dá à membrana o caráter de ''mosaico''?', '[{"id":"a","text":"As proteínas distribuídas na bicamada lipídica"},{"id":"b","text":"A parede celular de celulose"},{"id":"c","text":"O glicogênio armazenado no citoplasma"},{"id":"d","text":"Os ribossomos aderidos à face interna"}]'::jsonb, 'a', 'No modelo de Singer e Nicolson, proteínas ficam espalhadas pela bicamada de fosfolipídios como peças de um mosaico, e ambos se movimentam: daí ''mosaico fluido''.', 2)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l2')::uuid, md5('sapiens:bio-citologia')::uuid, 'Mitose: como uma célula vira duas', 'Prófase, metáfase, anáfase e telófase em vídeo real de microscopia, com o que cada fase tem de cobrável.', 1, 1680, true, false)
  on conflict (id) do nothing;
insert into public.exercises (id, lesson_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-l2-q1')::uuid, md5('sapiens:bio-l2')::uuid, 'Os cromossomos se alinham no plano equatorial da célula na:', '[{"id":"a","text":"prófase"},{"id":"b","text":"metáfase"},{"id":"c","text":"anáfase"},{"id":"d","text":"telófase"}]'::jsonb, 'b', 'Na metáfase, os cromossomos com condensação máxima se prendem às fibras do fuso e se alinham na placa equatorial. É a melhor fase para contar cromossomos (cariótipo).', 0)
  on conflict (id) do nothing;
insert into public.exercises (id, lesson_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-l2-q2')::uuid, md5('sapiens:bio-l2')::uuid, 'Uma célula com 2n = 46 cromossomos, ao fim da mitose, origina:', '[{"id":"a","text":"duas células com 23 cromossomos"},{"id":"b","text":"quatro células com 23 cromossomos"},{"id":"c","text":"duas células com 46 cromossomos"},{"id":"d","text":"quatro células com 46 cromossomos"}]'::jsonb, 'c', 'A mitose é equacional: mantém o número de cromossomos. Duas células-filhas idênticas, cada uma 2n = 46. Quatro células com n = 23 é o resultado da meiose.', 1)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l3')::uuid, md5('sapiens:bio-citologia')::uuid, 'Organelas e síntese de proteínas', 'Do DNA ao ribossomo, passando por retículo e Golgi: o caminho de uma proteína de exportação.', 2, 2160, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l4')::uuid, md5('sapiens:bio-citologia')::uuid, 'Respiração celular e fermentação', 'Glicólise, ciclo de Krebs e cadeia respiratória com o saldo de ATP que as provas pedem.', 3, 2280, false, false)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:bio-genetica')::uuid, (select id from public.courses where slug = 'biomedicas'), md5('sapiens:bio-biologia')::uuid, 'Genética e evolução', 1)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-gen-b1')::uuid, md5('sapiens:bio-genetica')::uuid, 'Do cruzamento Aa × Aa, a proporção esperada de descendentes com fenótipo dominante é:', '[{"id":"a","text":"1/4"},{"id":"b","text":"1/2"},{"id":"c","text":"3/4"},{"id":"d","text":"1"}]'::jsonb, 'c', 'Genótipos AA, Aa, Aa e aa (1:2:1). Três em quatro têm pelo menos um A, então 3/4 mostram o fenótipo dominante.', 0)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-gen-b2')::uuid, md5('sapiens:bio-genetica')::uuid, 'Uma pessoa do grupo O pode doar sangue para:', '[{"id":"a","text":"somente o grupo O"},{"id":"b","text":"os grupos A, B, AB e O"},{"id":"c","text":"somente o grupo AB"},{"id":"d","text":"os grupos A e B, mas não AB"}]'::jsonb, 'b', 'As hemácias do grupo O não têm aglutinogênios A nem B, por isso o grupo O é o doador universal no sistema ABO (considerando só o ABO).', 1)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l5')::uuid, md5('sapiens:bio-genetica')::uuid, 'Primeira Lei de Mendel', 'Monoibridismo, heredogramas e as probabilidades que caem todo ano.', 0, 1800, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l6')::uuid, md5('sapiens:bio-genetica')::uuid, 'Grupos sanguíneos ABO e Rh', 'Polialelia, transfusões e eritroblastose fetal em questões de Medicina.', 1, 2040, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l7')::uuid, md5('sapiens:bio-genetica')::uuid, 'Evolução: Darwin, Lamarck e a síntese moderna', 'O que separa as teorias e como a prova tenta confundir as duas.', 2, 1560, false, false)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:bio-fisiologia')::uuid, (select id from public.courses where slug = 'biomedicas'), md5('sapiens:bio-biologia')::uuid, 'Fisiologia humana', 2)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-fis-b1')::uuid, md5('sapiens:bio-fisiologia')::uuid, 'O sangue rico em oxigênio chega ao coração pelas:', '[{"id":"a","text":"veias cavas, no átrio direito"},{"id":"b","text":"veias pulmonares, no átrio esquerdo"},{"id":"c","text":"artérias pulmonares, no ventrículo direito"},{"id":"d","text":"artéria aorta, no ventrículo esquerdo"}]'::jsonb, 'b', 'O sangue oxigenado volta dos pulmões pelas veias pulmonares e entra no átrio esquerdo. É a pegadinha clássica: veia com sangue arterial.', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l8')::uuid, md5('sapiens:bio-fisiologia')::uuid, 'Sistema cardiovascular', 'Pequena e grande circulação, pressão arterial e o coração em quatro câmaras.', 0, 2100, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l9')::uuid, md5('sapiens:bio-fisiologia')::uuid, 'Sistema nervoso e sinapse', 'Potencial de ação, neurotransmissores e os reflexos que a prova adora.', 1, 1980, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l10')::uuid, md5('sapiens:bio-fisiologia')::uuid, 'Sistema endócrino', 'Hipófise, tireoide, pâncreas e o controle da glicemia.', 2, 1740, false, false)
  on conflict (id) do nothing;
insert into public.subjects (id, course_id, title, position) values (md5('sapiens:bio-quimica')::uuid, (select id from public.courses where slug = 'biomedicas'), 'Química', 1)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:bio-qgeral')::uuid, (select id from public.courses where slug = 'biomedicas'), md5('sapiens:bio-quimica')::uuid, 'Química geral', 100)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-qg-b1')::uuid, md5('sapiens:bio-qgeral')::uuid, 'Quantos mols há em 36 g de água (H₂O, massa molar 18 g/mol)?', '[{"id":"a","text":"0,5 mol"},{"id":"b","text":"1 mol"},{"id":"c","text":"2 mol"},{"id":"d","text":"18 mol"}]'::jsonb, 'c', 'n = m / M = 36 / 18 = 2 mol.', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l11')::uuid, md5('sapiens:bio-qgeral')::uuid, 'Modelos atômicos', 'De Dalton a Bohr, com os experimentos que derrubaram cada modelo.', 0, 1440, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l12')::uuid, md5('sapiens:bio-qgeral')::uuid, 'Ligações químicas e polaridade', 'Iônica, covalente e metálica, e por que a água é polar.', 1, 1860, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l13')::uuid, md5('sapiens:bio-qgeral')::uuid, 'Estequiometria', 'Mol, massa molar e a regra de três que resolve 80% das questões.', 2, 2220, false, false)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:bio-qorganica')::uuid, (select id from public.courses where slug = 'biomedicas'), md5('sapiens:bio-quimica')::uuid, 'Química orgânica', 101)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-qo-b1')::uuid, md5('sapiens:bio-qorganica')::uuid, 'O grupo funcional –COOH caracteriza:', '[{"id":"a","text":"álcoois"},{"id":"b","text":"ácidos carboxílicos"},{"id":"c","text":"ésteres"},{"id":"d","text":"cetonas"}]'::jsonb, 'b', 'A carboxila (–COOH) é o grupo dos ácidos carboxílicos, como o ácido acético do vinagre.', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l14')::uuid, md5('sapiens:bio-qorganica')::uuid, 'Funções orgânicas', 'Álcool, aldeído, cetona, ácido, éster e amina sem confusão.', 0, 2040, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l15')::uuid, md5('sapiens:bio-qorganica')::uuid, 'Isomeria', 'Plana e espacial, com os fármacos que caem em Medicina.', 1, 1800, false, false)
  on conflict (id) do nothing;
insert into public.subjects (id, course_id, title, position) values (md5('sapiens:bio-fisica')::uuid, (select id from public.courses where slug = 'biomedicas'), 'Física', 2)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:bio-fmec')::uuid, (select id from public.courses where slug = 'biomedicas'), md5('sapiens:bio-fisica')::uuid, 'Mecânica para a saúde', 200)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-fm-b1')::uuid, md5('sapiens:bio-fmec')::uuid, 'Um carro vai de 0 a 20 m/s em 5 s. Sua aceleração média é:', '[{"id":"a","text":"2 m/s²"},{"id":"b","text":"4 m/s²"},{"id":"c","text":"5 m/s²"},{"id":"d","text":"100 m/s²"}]'::jsonb, 'b', 'a = Δv / Δt = 20 / 5 = 4 m/s².', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l16')::uuid, md5('sapiens:bio-fmec')::uuid, 'Cinemática', 'Velocidade, aceleração e gráficos: o essencial sem enrolação.', 0, 1620, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l17')::uuid, md5('sapiens:bio-fmec')::uuid, 'Leis de Newton', 'Força resultante, atrito e plano inclinado.', 1, 1920, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l18')::uuid, md5('sapiens:bio-fmec')::uuid, 'Hidrostática e pressão sanguínea', 'Stevin e Pascal aplicados ao corpo humano.', 2, 1500, false, false)
  on conflict (id) do nothing;
insert into public.subjects (id, course_id, title, position) values (md5('sapiens:bio-redacao')::uuid, (select id from public.courses where slug = 'biomedicas'), 'Redação', 3)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:bio-red')::uuid, (select id from public.courses where slug = 'biomedicas'), md5('sapiens:bio-redacao')::uuid, 'Redação nota 1000', 300)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:bio-red-b1')::uuid, md5('sapiens:bio-red')::uuid, 'A competência 5 da redação do ENEM avalia:', '[{"id":"a","text":"o domínio da norma culta"},{"id":"b","text":"a proposta de intervenção para o problema"},{"id":"c","text":"a coesão entre os parágrafos"},{"id":"d","text":"a compreensão do tema"}]'::jsonb, 'b', 'A competência 5 pede uma proposta de intervenção detalhada e que respeite os direitos humanos.', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l19')::uuid, md5('sapiens:bio-red')::uuid, 'As cinco competências do ENEM', 'O que o corretor avalia em cada uma e onde se perde mais ponto.', 0, 1320, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:bio-l20')::uuid, md5('sapiens:bio-red')::uuid, 'Proposta de intervenção completa', 'Agente, ação, meio, finalidade e detalhamento, com exemplos de 200 pontos.', 1, 1560, false, false)
  on conflict (id) do nothing;

-- Exatas
insert into public.courses (id, slug, title, description, tagline, color, position, published) values (md5('sapiens:exatas')::uuid, 'exatas', 'Exatas', 'Matemática, Física e Química resolvidas passo a passo, com o raciocínio que as provas de Engenharia cobram: cada fórmula nasce de um problema.', 'Engenharias, Arquitetura, Computação e Economia.', '#ffb547', 1, false)
  on conflict (slug) do nothing;
insert into public.plans (id, course_id, code, name, months, monthly_cents, includes, recommended, active) values (md5('sapiens:exatas:mensal')::uuid, (select id from public.courses where slug = 'exatas'), 'mensal', 'Mensal', 1, 16990, array['Todas as videoaulas do curso', 'Listas em três níveis', 'Exercícios com correção na hora']::text[], false, false)
  on conflict (course_id, code) do nothing;
insert into public.plans (id, course_id, code, name, months, monthly_cents, includes, recommended, active) values (md5('sapiens:exatas:semestral')::uuid, (select id from public.courses where slug = 'exatas'), 'semestral', 'Semestral', 6, 13490, array['Tudo do mensal', 'Simulados mensais', 'Certificado de horas']::text[], true, false)
  on conflict (course_id, code) do nothing;
insert into public.plans (id, course_id, code, name, months, monthly_cents, includes, recommended, active) values (md5('sapiens:exatas:anual')::uuid, (select id from public.courses where slug = 'exatas'), 'anual', 'Anual', 12, 10990, array['Tudo do semestral', 'Plantão de dúvidas semanal', 'Plano de estudos até o ENEM']::text[], false, false)
  on conflict (course_id, code) do nothing;
insert into public.subjects (id, course_id, title, position) values (md5('sapiens:exa-matematica')::uuid, (select id from public.courses where slug = 'exatas'), 'Matemática', 0)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:exa-funcoes')::uuid, (select id from public.courses where slug = 'exatas'), md5('sapiens:exa-matematica')::uuid, 'Funções', 0)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:exa-fun-b1')::uuid, md5('sapiens:exa-funcoes')::uuid, 'O vértice da parábola y = x² − 4x + 3 tem abscissa:', '[{"id":"a","text":"x = 1"},{"id":"b","text":"x = 2"},{"id":"c","text":"x = 3"},{"id":"d","text":"x = 4"}]'::jsonb, 'b', 'xv = −b / 2a = 4 / 2 = 2.', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:exa-l1')::uuid, md5('sapiens:exa-funcoes')::uuid, 'Função do 1º grau e leitura de gráficos', 'Coeficiente angular, linear e a reta que aparece em toda prova de Ciências Exatas.', 0, 1740, true, false)
  on conflict (id) do nothing;
insert into public.exercises (id, lesson_id, prompt, choices, answer, explanation, position) values (md5('sapiens:exa-l1-q1')::uuid, md5('sapiens:exa-l1')::uuid, 'A reta f(x) = 3x − 6 corta o eixo x no ponto:', '[{"id":"a","text":"x = −6"},{"id":"b","text":"x = −2"},{"id":"c","text":"x = 2"},{"id":"d","text":"x = 3"}]'::jsonb, 'c', 'A raiz é onde f(x) = 0: 3x − 6 = 0, então x = 2.', 0)
  on conflict (id) do nothing;
insert into public.exercises (id, lesson_id, prompt, choices, answer, explanation, position) values (md5('sapiens:exa-l1-q2')::uuid, md5('sapiens:exa-l1')::uuid, 'Um táxi cobra R$ 5,00 de bandeirada e R$ 2,50 por km. Uma corrida de 8 km custa:', '[{"id":"a","text":"R$ 20,00"},{"id":"b","text":"R$ 25,00"},{"id":"c","text":"R$ 30,00"},{"id":"d","text":"R$ 40,00"}]'::jsonb, 'b', 'f(x) = 5 + 2,5x. Para x = 8: 5 + 20 = R$ 25,00.', 1)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:exa-l2')::uuid, md5('sapiens:exa-funcoes')::uuid, 'Função do 2º grau', 'Vértice, raízes e o problema de área máxima.', 1, 2040, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:exa-l3')::uuid, md5('sapiens:exa-funcoes')::uuid, 'Exponencial e logaritmo', 'Juros compostos, crescimento de bactérias e escala de pH.', 2, 2280, false, false)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:exa-geometria')::uuid, (select id from public.courses where slug = 'exatas'), md5('sapiens:exa-matematica')::uuid, 'Geometria', 1)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:exa-geo-b1')::uuid, md5('sapiens:exa-geometria')::uuid, 'Um cubo de aresta 3 cm tem volume de:', '[{"id":"a","text":"9 cm³"},{"id":"b","text":"18 cm³"},{"id":"c","text":"27 cm³"},{"id":"d","text":"54 cm³"}]'::jsonb, 'c', 'V = a³ = 3³ = 27 cm³.', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:exa-l4')::uuid, md5('sapiens:exa-geometria')::uuid, 'Semelhança de triângulos', 'A sombra do prédio, a escada na parede e outras questões clássicas.', 0, 1620, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:exa-l5')::uuid, md5('sapiens:exa-geometria')::uuid, 'Trigonometria no triângulo retângulo', 'Seno, cosseno, tangente e a tabela que vale a pena saber de cor.', 1, 1860, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:exa-l6')::uuid, md5('sapiens:exa-geometria')::uuid, 'Geometria espacial', 'Prismas, cilindros, cones e esferas: volume e área sem fórmula decorada.', 2, 2160, false, false)
  on conflict (id) do nothing;
insert into public.subjects (id, course_id, title, position) values (md5('sapiens:exa-fisica')::uuid, (select id from public.courses where slug = 'exatas'), 'Física', 1)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:exa-mecanica')::uuid, (select id from public.courses where slug = 'exatas'), md5('sapiens:exa-fisica')::uuid, 'Mecânica', 100)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:exa-mec-b1')::uuid, md5('sapiens:exa-mecanica')::uuid, 'No lançamento oblíquo, no ponto mais alto da trajetória, a velocidade:', '[{"id":"a","text":"é zero"},{"id":"b","text":"é só a componente horizontal"},{"id":"c","text":"é só a componente vertical"},{"id":"d","text":"é máxima"}]'::jsonb, 'b', 'A componente vertical zera no topo; a horizontal se mantém (sem resistência do ar).', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:exa-l7')::uuid, md5('sapiens:exa-mecanica')::uuid, 'Energia mecânica e o pêndulo', 'Energia cinética e potencial trocando de lugar num pêndulo real: a conservação de energia que salva a prova.', 0, 1560, true, false)
  on conflict (id) do nothing;
insert into public.exercises (id, lesson_id, prompt, choices, answer, explanation, position) values (md5('sapiens:exa-l7-q1')::uuid, md5('sapiens:exa-l7')::uuid, 'Sem atrito, no ponto mais baixo da trajetória de um pêndulo:', '[{"id":"a","text":"a energia potencial é máxima"},{"id":"b","text":"a velocidade é máxima"},{"id":"c","text":"a energia mecânica é zero"},{"id":"d","text":"a velocidade é zero"}]'::jsonb, 'b', 'No ponto mais baixo, a energia potencial gravitacional é mínima e toda a energia mecânica está na forma cinética: a velocidade é máxima.', 0)
  on conflict (id) do nothing;
insert into public.exercises (id, lesson_id, prompt, choices, answer, explanation, position) values (md5('sapiens:exa-l7-q2')::uuid, md5('sapiens:exa-l7')::uuid, 'Um corpo de 2 kg cai de 5 m de altura (g = 10 m/s²). Desprezando o ar, ele chega ao chão a:', '[{"id":"a","text":"5 m/s"},{"id":"b","text":"10 m/s"},{"id":"c","text":"20 m/s"},{"id":"d","text":"50 m/s"}]'::jsonb, 'b', 'mgh = mv²/2 → v = √(2gh) = √100 = 10 m/s. A massa se cancela.', 1)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:exa-l8')::uuid, md5('sapiens:exa-mecanica')::uuid, 'Lançamento oblíquo', 'A trajetória parabólica decomposta em dois movimentos simples.', 1, 1980, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:exa-l9')::uuid, md5('sapiens:exa-mecanica')::uuid, 'Quantidade de movimento e colisões', 'Impulso, choques elásticos e o pêndulo balístico.', 2, 1800, false, false)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:exa-eletricidade')::uuid, (select id from public.courses where slug = 'exatas'), md5('sapiens:exa-fisica')::uuid, 'Eletricidade', 101)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:exa-ele-b1')::uuid, md5('sapiens:exa-eletricidade')::uuid, 'Um resistor de 10 Ω ligado a 20 V é percorrido por uma corrente de:', '[{"id":"a","text":"0,5 A"},{"id":"b","text":"2 A"},{"id":"c","text":"10 A"},{"id":"d","text":"200 A"}]'::jsonb, 'b', 'U = R·i → i = 20 / 10 = 2 A.', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:exa-l10')::uuid, md5('sapiens:exa-eletricidade')::uuid, 'Circuitos e Lei de Ohm', 'Resistores em série e paralelo e a conta de luz no fim do mês.', 0, 1920, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:exa-l11')::uuid, md5('sapiens:exa-eletricidade')::uuid, 'Campo elétrico', 'Linhas de campo, força entre cargas e potencial.', 1, 1680, false, false)
  on conflict (id) do nothing;
insert into public.subjects (id, course_id, title, position) values (md5('sapiens:exa-quimica')::uuid, (select id from public.courses where slug = 'exatas'), 'Química', 2)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:exa-fisqui')::uuid, (select id from public.courses where slug = 'exatas'), md5('sapiens:exa-quimica')::uuid, 'Físico-química', 200)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:exa-fq-b1')::uuid, md5('sapiens:exa-fisqui')::uuid, 'Uma reação com ΔH < 0 é:', '[{"id":"a","text":"endotérmica, absorve calor"},{"id":"b","text":"exotérmica, libera calor"},{"id":"c","text":"isotérmica"},{"id":"d","text":"impossível de ocorrer"}]'::jsonb, 'b', 'ΔH negativo significa que os produtos têm menos energia que os reagentes: a diferença sai como calor (exotérmica).', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:exa-l12')::uuid, md5('sapiens:exa-fisqui')::uuid, 'Termoquímica', 'Entalpia, Lei de Hess e reações exo e endotérmicas.', 0, 1800, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:exa-l13')::uuid, md5('sapiens:exa-fisqui')::uuid, 'Eletroquímica', 'Pilhas, eletrólise e a corrosão que a engenharia combate.', 1, 2100, false, false)
  on conflict (id) do nothing;

-- Humanas
insert into public.courses (id, slug, title, description, tagline, color, position, published) values (md5('sapiens:humanas')::uuid, 'humanas', 'Humanas', 'História, Geografia, Filosofia, Sociologia e Redação em aulas que conectam o fato ao mapa e à manchete: o repertório que a redação e as provas de Direito pedem.', 'Direito, Psicologia, Jornalismo, Relações Internacionais.', '#ff8a72', 2, false)
  on conflict (slug) do nothing;
insert into public.plans (id, course_id, code, name, months, monthly_cents, includes, recommended, active) values (md5('sapiens:humanas:mensal')::uuid, (select id from public.courses where slug = 'humanas'), 'mensal', 'Mensal', 1, 14990, array['Todas as videoaulas do curso', 'Material em PDF', 'Exercícios com correção na hora']::text[], false, false)
  on conflict (course_id, code) do nothing;
insert into public.plans (id, course_id, code, name, months, monthly_cents, includes, recommended, active) values (md5('sapiens:humanas:semestral')::uuid, (select id from public.courses where slug = 'humanas'), 'semestral', 'Semestral', 6, 11990, array['Tudo do mensal', 'Tema de redação semanal', 'Certificado de horas']::text[], true, false)
  on conflict (course_id, code) do nothing;
insert into public.plans (id, course_id, code, name, months, monthly_cents, includes, recommended, active) values (md5('sapiens:humanas:anual')::uuid, (select id from public.courses where slug = 'humanas'), 'anual', 'Anual', 12, 9990, array['Tudo do semestral', 'Correção de 2 redações por mês', 'Plano de estudos até o ENEM']::text[], false, false)
  on conflict (course_id, code) do nothing;
insert into public.subjects (id, course_id, title, position) values (md5('sapiens:hum-historia')::uuid, (select id from public.courses where slug = 'humanas'), 'História', 0)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:hum-brasil')::uuid, (select id from public.courses where slug = 'humanas'), md5('sapiens:hum-historia')::uuid, 'História do Brasil', 0)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:hum-br-b1')::uuid, md5('sapiens:hum-brasil')::uuid, 'A Constituição brasileira atual, chamada de ''Constituição Cidadã'', é de:', '[{"id":"a","text":"1946"},{"id":"b","text":"1967"},{"id":"c","text":"1988"},{"id":"d","text":"1994"}]'::jsonb, 'c', 'Promulgada em 5 de outubro de 1988, marcou o fim da transição democrática.', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:hum-l1')::uuid, md5('sapiens:hum-brasil')::uuid, 'Era Vargas: do tenentismo ao Estado Novo', 'Revolução de 1930, CLT e propaganda: o período mais cobrado de História do Brasil no ENEM.', 0, 2040, true, false)
  on conflict (id) do nothing;
insert into public.exercises (id, lesson_id, prompt, choices, answer, explanation, position) values (md5('sapiens:hum-l1-q1')::uuid, md5('sapiens:hum-l1')::uuid, 'A Consolidação das Leis do Trabalho (CLT) foi promulgada durante:', '[{"id":"a","text":"a República Velha"},{"id":"b","text":"o Estado Novo"},{"id":"c","text":"o governo de Juscelino Kubitschek"},{"id":"d","text":"a Ditadura Militar"}]'::jsonb, 'b', 'A CLT é de 1943, em pleno Estado Novo (1937–1945). Ela reuniu a legislação trabalhista criada desde 1930.', 0)
  on conflict (id) do nothing;
insert into public.exercises (id, lesson_id, prompt, choices, answer, explanation, position) values (md5('sapiens:hum-l1-q2')::uuid, md5('sapiens:hum-l1')::uuid, 'O Estado Novo se caracterizou por:', '[{"id":"a","text":"eleições diretas e liberdade partidária"},{"id":"b","text":"centralização do poder, censura e propaganda oficial"},{"id":"c","text":"parlamentarismo e descentralização"},{"id":"d","text":"política do café com leite"}]'::jsonb, 'b', 'Com a Constituição de 1937, Vargas fechou o Congresso, extinguiu partidos e criou o DIP, responsável pela censura e pela propaganda.', 1)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:hum-l2')::uuid, md5('sapiens:hum-brasil')::uuid, 'Brasil Colônia e o ciclo do açúcar', 'Capitanias, engenhos e a escravidão que estruturou a economia colonial.', 1, 1800, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:hum-l3')::uuid, md5('sapiens:hum-brasil')::uuid, 'Ditadura Militar e redemocratização', 'Do golpe de 1964 à Constituição de 1988.', 2, 2160, false, false)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:hum-geral')::uuid, (select id from public.courses where slug = 'humanas'), md5('sapiens:hum-historia')::uuid, 'História geral', 1)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:hum-ge-b1')::uuid, md5('sapiens:hum-geral')::uuid, 'A queda do Muro de Berlim ocorreu em:', '[{"id":"a","text":"1961"},{"id":"b","text":"1975"},{"id":"c","text":"1989"},{"id":"d","text":"1991"}]'::jsonb, 'c', 'O Muro caiu em novembro de 1989; a URSS se dissolveu em 1991.', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:hum-l4')::uuid, md5('sapiens:hum-geral')::uuid, 'Revolução Francesa', 'Estados Gerais, Terror e o legado dos direitos do homem.', 0, 1920, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:hum-l5')::uuid, md5('sapiens:hum-geral')::uuid, 'Guerra Fria', 'Bipolaridade, corrida armamentista e a queda do Muro.', 1, 1740, false, false)
  on conflict (id) do nothing;
insert into public.subjects (id, course_id, title, position) values (md5('sapiens:hum-geografia')::uuid, (select id from public.courses where slug = 'humanas'), 'Geografia', 1)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:hum-geo')::uuid, (select id from public.courses where slug = 'humanas'), md5('sapiens:hum-geografia')::uuid, 'Geografia humana', 100)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:hum-geo-b1')::uuid, md5('sapiens:hum-geo')::uuid, 'O Mercosul foi criado pelo Tratado de:', '[{"id":"a","text":"Tordesilhas"},{"id":"b","text":"Assunção"},{"id":"c","text":"Versalhes"},{"id":"d","text":"Maastricht"}]'::jsonb, 'b', 'O Tratado de Assunção (1991) criou o Mercosul. Maastricht (1992) é o da União Europeia.', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:hum-l6')::uuid, md5('sapiens:hum-geo')::uuid, 'Urbanização: o mundo visto à noite', 'As luzes do planeta contam onde vivemos: metrópoles, megalópoles e a urbanização brasileira.', 0, 1620, true, false)
  on conflict (id) do nothing;
insert into public.exercises (id, lesson_id, prompt, choices, answer, explanation, position) values (md5('sapiens:hum-l6-q1')::uuid, md5('sapiens:hum-l6')::uuid, 'A conurbação é o processo em que:', '[{"id":"a","text":"a população rural supera a urbana"},{"id":"b","text":"cidades vizinhas crescem até se unir fisicamente"},{"id":"c","text":"uma cidade perde população para o campo"},{"id":"d","text":"o centro da cidade se esvazia à noite"}]'::jsonb, 'b', 'Na conurbação, as manchas urbanas de municípios vizinhos se encontram e passam a funcionar como uma só área contínua.', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:hum-l7')::uuid, md5('sapiens:hum-geo')::uuid, 'Globalização e blocos econômicos', 'Mercosul, União Europeia e as redes que encurtam o mundo.', 1, 1860, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:hum-l8')::uuid, md5('sapiens:hum-geo')::uuid, 'Questão agrária no Brasil', 'Concentração fundiária, agronegócio e reforma agrária.', 2, 1680, false, false)
  on conflict (id) do nothing;
insert into public.subjects (id, course_id, title, position) values (md5('sapiens:hum-filosofia')::uuid, (select id from public.courses where slug = 'humanas'), 'Filosofia e Sociologia', 2)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:hum-filo')::uuid, (select id from public.courses where slug = 'humanas'), md5('sapiens:hum-filosofia')::uuid, 'Pensadores que caem na prova', 200)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:hum-filo-b1')::uuid, md5('sapiens:hum-filo')::uuid, 'Para Hobbes, no estado de natureza os homens vivem em:', '[{"id":"a","text":"harmonia e bondade natural"},{"id":"b","text":"guerra de todos contra todos"},{"id":"c","text":"propriedade coletiva"},{"id":"d","text":"obediência a um rei divino"}]'::jsonb, 'b', 'Hobbes descreve o estado de natureza como ''guerra de todos contra todos''; por isso os homens aceitam um soberano forte (o Leviatã).', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:hum-l9')::uuid, md5('sapiens:hum-filo')::uuid, 'Platão e Aristóteles', 'O mundo das ideias, a ética e a política na Grécia antiga.', 0, 1560, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:hum-l10')::uuid, md5('sapiens:hum-filo')::uuid, 'Contratualistas: Hobbes, Locke e Rousseau', 'Estado de natureza e contrato social, lado a lado.', 1, 1980, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:hum-l11')::uuid, md5('sapiens:hum-filo')::uuid, 'Durkheim, Weber e Marx', 'Os três clássicos da Sociologia em uma aula.', 2, 2100, false, false)
  on conflict (id) do nothing;
insert into public.subjects (id, course_id, title, position) values (md5('sapiens:hum-redacao')::uuid, (select id from public.courses where slug = 'humanas'), 'Redação', 3)
  on conflict (id) do nothing;
insert into public.modules (id, course_id, subject_id, title, position) values (md5('sapiens:hum-red')::uuid, (select id from public.courses where slug = 'humanas'), md5('sapiens:hum-redacao')::uuid, 'Redação e repertório', 300)
  on conflict (id) do nothing;
insert into public.exercises (id, module_id, prompt, choices, answer, explanation, position) values (md5('sapiens:hum-red-b1')::uuid, md5('sapiens:hum-red')::uuid, 'Na redação do ENEM, o repertório sociocultural é avaliado principalmente na competência:', '[{"id":"a","text":"1"},{"id":"b","text":"2"},{"id":"c","text":"4"},{"id":"d","text":"5"}]'::jsonb, 'b', 'A competência 2 avalia a compreensão do tema e o uso de repertório de outras áreas do conhecimento.', 0)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:hum-l12')::uuid, md5('sapiens:hum-red')::uuid, 'Repertório sociocultural legitimado', 'Como citar autor, lei e dado sem parecer decoreba.', 0, 1440, false, false)
  on conflict (id) do nothing;
insert into public.lessons (id, module_id, title, description, position, duration_seconds, free, published) values (md5('sapiens:hum-l13')::uuid, md5('sapiens:hum-red')::uuid, 'Argumentação em dois parágrafos', 'Tópico frasal, desenvolvimento e fechamento que conversa com a tese.', 1, 1740, false, false)
  on conflict (id) do nothing;

commit;
