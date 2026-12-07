# EVOLVE Beta — Histórico de versões

## 0.4 — 7 de dezembro de 2026

- **Personalizar:** nova tela com modo (automático/escuro/claro), 8 paletas + cores próprias, 5 fundos, efeitos (aurora, grade, pontos), 4 fontes, tamanho da interface, cantos, animações on/off, ícones das áreas, frase pessoal e blocos da tela inicial. Botão “Surpreenda-me”. Tudo salvo no espaço e no backup.
- **Mascote Evo:** reage à semana (radiante, feliz, tranquilo, triste, chorando, dormindo e comemorando), ganha XP e cresce de semente a flor. Nome, cor e acessório personalizáveis. Comemora conclusões e check-ins.
- **Criar meta com o Evo:** sugestões baseadas em prioridades sem meta, sono e energia dos check-ins, metas batidas (subir nível) e pendências de reuniões. A sugestão abre o formulário já preenchido.
- **Reuniões:** importa as anotações do Gemini (Google Meet) por texto colado, arquivo .txt/.html ou Google Drive (escopo `drive.meet.readonly`). Lê “Próximas etapas”, identifica responsável e prazo e separa em Para você, Te envolvem e Acompanhar. Revisão antes de criar, deduplicação, agendamento na agenda e histórico com resumo.
- **Design system VagaFácil (NoSenSe Creations) como visual padrão:** papel #F8F8F8, preto #121212, roxo #BF00FF (ação), azul #00A3FF e rosa #FF00FF; Plus Jakarta Sans + Barlow Condensed na marca. Barra lateral preta com filete em degradê, botões contornados que ficam pretos no hover, selos em pílula, KPI em degradê, cartão de abertura escuro com brilho roxo/azul e modo escuro na paleta “filme”. O visual anterior continua em Personalizar → Design system → EVOLVE clássico.
- **Família de mascotes:** além do Broto (Evo), agora há Robô (Bit), Gato (Miau), Nuvem (Nimbus), Chama (Faísca) e Gota (Pingo). Todos têm os 7 humores e os acessórios, e cada um tem cor própria, nome sugerido e 4 estágios de evolução (ex.: Protótipo → Turbo, Névoa → Céu aberto). A escolha aparece no primeiro acesso e em Personalizar.
- **Mascote secreto: Chimpanzé (edição especial NoSenSe Creations)** com a arte oficial da marca. As 7 emoções são desenhadas por cima da arte, no mesmo traço (pálpebras, sobrancelhas, lágrimas, sorriso). Evolui de Filhote → Curioso (notas musicais) → Estiloso (óculos na testa) → Lenda NoSenSe (cachimbo de bolhas). Liberado por código; o app guarda apenas o hash SHA-256 (5 tentativas antes de uma pausa de 30 s).
- **Mascote secreto: Sasah** (liberada por código) com as emotes oficiais dela: cada humor do app é uma emote (brilho nos olhos, risada, joinha, preocupada, chorando, dormindo no cobertor e comemorando). Evolui de Offline → Ao vivo (selo LIVE) → Em alta (corações) → Viral (emote de óculos escuros no humor tranquilo). Arte: emotes do canal da Sasah.
- **Configurações → Seu mascote:** trocar de espécie, desbloquear os secretos com código, renomear e ligar ou desligar o mascote no início e as falas, sem sair das configurações.
- Cache da PWA atualizado para `evolve-beta-v4-plus`.

**Para a busca automática no Google:** ativar a Google Drive API no projeto do Google Cloud, adicionar o escopo `https://www.googleapis.com/auth/drive.meet.readonly` na tela de consentimento e preencher `googleClientId` em `config.js`. É um escopo restrito: em modo de teste funciona para os testadores cadastrados; para uso público exige verificação do Google.

## 0.3 — 28 de outubro de 2026

- UX Research opcional: consentimento, revogação e exportação de dados locais.
- Eventos de uso restritos a categorias; textos privados e calendários não são coletados.
- Feedback qualitativo voluntário e Research Lab com importação local.
- Esquema SQL de pesquisa com RLS para futura integração autenticada ao Supabase.
- Corrigido o cache offline da PWA: cada página mantém sua própria resposta, sem exibir a tela principal quando o usuário pede o painel de pesquisa.
- Atualização do cache da PWA para que versões antigas sejam substituídas após acesso online.

**Ainda pendente:** autenticação Supabase, coleta centralizada e integração Google Calendar precisam de configuração externa; o Research Lab sem essa configuração usa importação voluntária de arquivos JSON.
