
import os
import unicodedata
from pathlib import Path
import requests
import spacy
import mysql.connector
from datetime import datetime
from dotenv import load_dotenv

caminho_env = Path(__file__).resolve().parent.parent / ".env"

if caminho_env.is_file():
    load_dotenv(dotenv_path=caminho_env)
else:
    load_dotenv()

nlp = spacy.load("pt_core_news_sm")

NEWS_API_URL = "https://newsapi.org/v2/everything"
NEWS_API_KEY = os.getenv("NEWS_API_KEY")

DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "port": int(os.getenv("DB_PORT", 3306)),
    "user": os.getenv("DB_USER"),
    "password": os.getenv("DB_PASSWORD"),
    "database": os.getenv("DB_DATABASE") or os.getenv("DB_NAME") or "opencollege"
}

AREAS = {
    1: [
        "educacao", "ensino", "pedagogia", "aprendizagem",
        "alfabetizacao", "formacao de professores",
        "instituicao de ensino", "educacao superior",
        "graduacao", "diploma universitario", "professor",
        "docencia", "licenciatura", "escola", "universidade",
        "metodologia de ensino", "educacao profissional",
        "ensino tecnico", "qualificacao profissional",
        "formacao academica", "coordenador pedagogico",
        "gestao escolar", "tutor", "educador",
        "capacitacao", "ensino a distancia", "ead",
        "aprendizagem digital", "desenvolvimento educacional"
    ],
    2: [
        "literatura", "filosofia", "historia da arte",
        "patrimonio cultural", "linguistica",
        "artes visuais", "producao artistica",
        "estudos culturais", "cultura", "artes",
        "museu", "teatro", "cinema", "musica",
        "traducao", "interpretacao", "producao cultural",
        "conservacao", "restauracao", "historia",
        "arqueologia", "biblioteconomia", "arquivologia",
        "curadoria", "artista", "escritor",
        "designer", "producao editorial", "idiomas"
    ],
    3: [
        "comunicacao social", "jornalismo",
        "publicidade e propaganda", "relacoes publicas",
        "producao audiovisual", "ciencias sociais",
        "sociologia", "ciencia politica",
        "marketing", "marketing digital", "midia",
        "redes sociais", "comunicacao corporativa",
        "assessoria de imprensa", "conteudo digital",
        "reportagem", "jornalista", "publicidade",
        "propaganda", "influenciador digital",
        "comunicacao institucional", "pesquisa de opiniao",
        "producao de video", "gestao de marca",
        "branding", "social media", "relacoes governamentais",
        "analista de marketing"
    ],
    4: [
        "administracao de empresas", "gestao empresarial",
        "gestao de negocios", "ciencias contabeis",
        "contabilidade", "empreendedorismo",
        "recursos humanos", "direito trabalhista",
        "direito penal", "direito civil",
        "direito empresarial", "legislacao",
        "advocacia", "advogado", "procurador",
        "desembargador", "magistratura",
        "financas", "economia", "gestao financeira",
        "controladoria", "auditoria", "investimento",
        "comercio", "vendas", "recrutamento",
        "selecao", "departamento pessoal", "compliance",
        "consultoria empresarial", "analista financeiro",
        "contador", "administrador", "gestor",
        "analista de rh", "gerente comercial",
        "gestao de projetos", "empreendedor",
        "analista de negocios", "planejamento estrategico",
        "gestao de pessoas", "mercado financeiro",
        "tributacao", "direito", "juridico"
    ],
    5: [
        "matematica", "estatistica", "ciencias naturais",
        "quimica", "fisica", "biologia",
        "bioquimica", "analise matematica",
        "pesquisa cientifica", "pesquisa aplicada",
        "laboratorio", "analise de dados",
        "modelagem matematica", "probabilidade",
        "geologia", "astronomia", "biotecnologia",
        "pesquisador", "cientista", "biologo",
        "quimico", "fisico", "estatistico",
        "analista estatistico", "pesquisa experimental",
        "metodos quantitativos", "analise laboratorial",
        "desenvolvimento cientifico", "pesquisa academica",
        "controle de qualidade", "analise quimica"
    ],
    6: [
        "inteligencia artificial", "ia generativa",
        "ciencia da computacao", "computacao",
        "programacao", "desenvolvimento de software",
        "engenharia de software", "desenvolvimento de sistemas",
        "banco de dados", "banco de dados relacional",
        "sql", "sqlite", "sql lite", "mysql", "postgresql",
        "ciencia de dados", "seguranca da informacao",
        "ciberseguranca", "machine learning",
        "deep learning", "aprendizado de maquina",
        "redes neurais", "modelos de linguagem",
        "algoritmo", "programador", "software",
        "informatica", "tecnologia da informacao",
        "desenvolvedor", "desenvolvimento web",
        "cloud computing", "computacao em nuvem",
        "big data", "analise de sistemas",
        "infraestrutura de ti", "devops",
        "automacao de software", "robotica",
        "engenharia de dados", "aplicativo",
        "sistema operacional", "analista de sistemas",
        "desenvolvedor backend", "desenvolvedor frontend",
        "desenvolvedor full stack", "programador java",
        "programador python", "administrador de banco de dados",
        "analista de dados", "engenheiro de dados",
        "arquiteto de software", "teste de software",
        "qualidade de software", "inteligencia computacional",
        "suporte tecnico", "redes de computadores",
        "infraestrutura tecnologica", "computacao grafica"
    ],
    7: [
        "engenharia civil", "engenharia mecanica",
        "engenharia eletrica", "engenharia quimica",
        "engenharia de producao", "engenharia ambiental",
        "construcao civil", "processos industriais",
        "automacao industrial", "infraestrutura",
        "industria", "manufatura", "producao industrial",
        "engenharia de materiais", "engenharia de alimentos",
        "engenharia de energia", "engenharia de controle",
        "engenharia de seguranca", "projeto industrial",
        "gestao da qualidade", "manutencao industrial",
        "engenheiro", "tecnico industrial",
        "engenharia de processos", "engenharia eletronica",
        "engenharia de automacao", "engenharia de minas",
        "engenharia naval", "engenharia aeronautica",
        "engenharia agricola", "engenharia de petroleo",
        "engenharia estrutural", "supervisor de producao",
        "tecnico em mecanica", "tecnico em eletrotecnica",
        "controle de processos"
    ],
    8: [
        "agricultura", "agronegocio", "pecuaria",
        "medicina veterinaria", "silvicultura",
        "producao agricola", "producao rural",
        "pesca", "zootecnia", "agroindustria",
        "agricultura familiar", "irrigacao",
        "maquinas agricolas", "gestao rural",
        "manejo animal", "producao vegetal",
        "producao animal", "agrotecnologia",
        "sustentabilidade rural", "agronomo",
        "agronomia", "veterinario", "veterinaria",
        "tecnico agricola", "engenheiro agronomo",
        "agricultura de precisao", "defensivos agricolas",
        "cultivo", "plantio", "colheita", "pecuarista",
        "insumos agricolas", "gestao do agronegocio"
    ],
    9: [
        "medicina", "enfermagem", "odontologia",
        "farmacia", "saude publica", "saude mental",
        "atendimento hospitalar", "fisioterapia",
        "nutricao", "diagnostico medico",
        "hospital", "medico", "enfermeiro",
        "psicologia", "biomedicina", "saude",
        "telemedicina", "terapia", "clinica",
        "vigilancia sanitaria", "gestao hospitalar",
        "saude ocupacional", "farmaceutico",
        "dentista", "psicologo", "fisioterapeuta",
        "nutricionista", "biomedico", "tecnico de enfermagem",
        "analises clinicas", "saude coletiva",
        "saude preventiva", "atendimento medico",
        "diagnostico por imagem", "laboratorio clinico",
        "medicina do trabalho", "terapia ocupacional",
        "fonoaudiologia", "radiologia", "obstetricia"
    ],
    10: [
        "turismo", "hotelaria", "servicos de hospedagem",
        "transporte publico", "logistica",
        "seguranca publica", "servicos de transporte",
        "gestao de turismo", "transporte",
        "aviacao", "mobilidade urbana", "comercio exterior",
        "operacoes logisticas", "cadeia de suprimentos",
        "atendimento ao cliente", "servicos",
        "seguranca privada", "eventos",
        "gastronomia", "hospitalidade",
        "comissario de bordo", "agente de viagens",
        "recepcionista", "motorista", "almoxarifado",
        "estoque", "distribuicao", "operador logistico",
        "gestao de frota", "tecnico em seguranca",
        "organizacao de eventos", "gestao de servicos",
        "atendimento", "transportadora"
    ],
    11: [
        "programas basicos", "educacao basica",
        "alfabetizacao basica", "ensino fundamental",
        "ensino medio", "formacao inicial",
        "qualificacao basica", "educacao infantil",
        "formacao profissional inicial",
        "curso profissionalizante", "curso livre",
        "aprendizagem profissional", "jovem aprendiz",
        "educacao de jovens e adultos", "eja",
        "formacao continuada"
    ]
}


def normalizar_texto(texto):
    texto = unicodedata.normalize("NFD", texto.lower())

    return "".join(
        caractere for caractere in texto
        if unicodedata.category(caractere) != "Mn"
    )


def obter_lemas(texto):
    doc = nlp(texto.lower())

    return {
        normalizar_texto(token.lemma_)
        for token in doc
        if not token.is_punct and not token.is_space
    }


def pontuar_area(texto, lemas, termos):
    pontos = 0

    for termo in termos:
        termo_normalizado = normalizar_texto(termo)

        if " " in termo_normalizado:
            if termo_normalizado in texto:
                pontos += 1
        elif termo_normalizado in lemas:
            pontos += 1

    return pontos


def identificar_area(titulo, descricao):
    titulo_normalizado = normalizar_texto(titulo)
    descricao_normalizada = normalizar_texto(descricao)

    lemas_titulo = obter_lemas(titulo)
    lemas_descricao = obter_lemas(descricao)

    pontuacoes = {}

    for id_area, termos in AREAS.items():
        pontos_titulo = pontuar_area(
            titulo_normalizado,
            lemas_titulo,
            termos
        )

        pontos_descricao = pontuar_area(
            descricao_normalizada,
            lemas_descricao,
            termos
        )

        pontuacoes[id_area] = (pontos_titulo * 2) + pontos_descricao

    maior_pontuacao = max(pontuacoes.values())

    if maior_pontuacao < 2:
        return None

    melhores_areas = [
        id_area
        for id_area, pontos in pontuacoes.items()
        if pontos == maior_pontuacao
    ]

    return melhores_areas[0]


def calcular_pontuacao(titulo, descricao):
    texto_inteiro = f"{titulo} {descricao}"
    lemas = obter_lemas(texto_inteiro)

    nota = 0

    if any(termo in lemas for termo in [
        "mercado", "trabalho", "trabalhar",
        "empregabilidade", "emprego", "vaga",
        "carreira", "profissional", "contratacao",
        "demissao", "demitir", "layoff",
        "crise", "desemprego"
    ]):
        nota += 3

    if any(termo in lemas for termo in [
        "graduacao", "graduar", "graduado",
        "ensino", "superior", "faculdade",
        "universidade", "universitario",
        "curso", "educacao", "formacao"
    ]):
        nota += 2

    if any(termo in lemas for termo in [
        "futebol", "famoso", "policia", "transito"
    ]):
        nota -= 3

    return nota


def converter_data(data):
    if not data:
        return datetime.now()

    try:
        return datetime.fromisoformat(
            data.replace("Z", "+00:00")
        ).replace(tzinfo=None)

    except (ValueError, TypeError):
        return datetime.now()


def converter_interesses(interesses):
    resultado = set()

    for interesse in interesses:
        if interesse is None:
            continue

        try:
            resultado.add(int(interesse))
        except (ValueError, TypeError):
            continue

    return resultado


def buscar_noticias():
    params = {
        "q": '"mercado de trabalho" OR empregabilidade OR "ensino superior"',
        "language": "pt",
        "sortBy": "publishedAt",
        "pageSize": 100,
        "apiKey": NEWS_API_KEY
    }

    try:
        response = requests.get(
            NEWS_API_URL,
            params=params,
            timeout=30
        )

        if response.status_code != 200:
            print(
                f"Erro ao acessar NewsAPI "
                f"(Status {response.status_code}): {response.text}"
            )
            return []

        dados = response.json()

        if dados.get("status") != "ok":
            print(
                "Erro retornado pela NewsAPI: "
                f"{dados.get('message', 'Erro desconhecido')}"
            )
            return []

        return dados.get("articles", [])

    except requests.RequestException as erro:
        print(f"Erro na comunicação com a NewsAPI: {erro}")
        return []


def preparar_noticias(artigos):
    noticias = []
    urls_processadas = set()

    print("Processando notícias com spaCy...")

    for artigo in artigos:
        titulo = (artigo.get("title") or "").strip()[:150]
        descricao = (artigo.get("description") or "").strip()[:1000]
        url = (artigo.get("url") or "").strip()[:255]
        data = artigo.get("publishedAt")

        if not titulo or not url or titulo == "[Removed]":
            continue

        if url in urls_processadas:
            continue

        urls_processadas.add(url)

        nota = calcular_pontuacao(titulo, descricao)

        if nota < 0:
            print(f"[IGNORADA - NOTA {nota}] {titulo}")
            continue

        id_area = identificar_area(titulo, descricao)

        if id_area is None:
            print(f"[IGNORADA - ÁREA NÃO IDENTIFICADA] {titulo}")
            continue

        noticia = {
            "titulo": titulo,
            "descricao": descricao,
            "url": url,
            "data_noticia": converter_data(data),
            "id_area": id_area,
            "nota": nota
        }

        noticias.append(noticia)

        print(
            f"[APROVADA] Área {id_area} | "
            f"Nota {nota} | {titulo[:65]}"
        )

    noticias.sort(
        key=lambda noticia: (
            noticia["nota"],
            noticia["data_noticia"]
        ),
        reverse=True
    )

    return noticias


def selecionar_noticias_usuario(cursor, id_usuario, interesses, noticias):
    if not noticias:
        return []

    urls = [noticia["url"] for noticia in noticias]

    placeholders = ", ".join(["%s"] * len(urls))

    cursor.execute(
        f"""
            SELECT url
            FROM tblNoticia
            WHERE fkUsuario = %s
            AND url IN ({placeholders})
        """,
        (id_usuario, *urls)
    )

    urls_existentes = {
        resultado[0]
        for resultado in cursor.fetchall()
    }

    disponiveis = [
        noticia
        for noticia in noticias
        if noticia["url"] not in urls_existentes
    ]

    interessadas = sorted(
        [
            noticia
            for noticia in disponiveis
            if noticia["id_area"] in interesses
        ],
        key=lambda noticia: (
            noticia["nota"],
            noticia["data_noticia"]
        ),
        reverse=True
    )

    outras = sorted(
        [
            noticia
            for noticia in disponiveis
            if noticia["id_area"] not in interesses
        ],
        key=lambda noticia: (
            noticia["nota"],
            noticia["data_noticia"]
        ),
        reverse=True
    )

    return (interessadas + outras)[:10]


def inserir_noticias_usuario(cursor, conexao, id_usuario, noticias):
    sql_insert = """
        INSERT IGNORE INTO tblNoticia (
            titulo,
            descricao,
            url,
            dtNoticia,
            setor,
            nota,
            fkUsuario
        )
        VALUES (%s, %s, %s, %s, %s, %s, %s)
    """

    noticias_inseridas = 0

    for noticia in noticias:
        valores = (
            noticia["titulo"],
            noticia["descricao"],
            noticia["url"],
            noticia["data_noticia"],
            str(noticia["id_area"]),
            noticia["nota"],
            id_usuario
        )

        cursor.execute(sql_insert, valores)

        if cursor.rowcount > 0:
            noticias_inseridas += 1

            print(
                f"   [SALVA] Usuário {id_usuario} | "
                f"Área {noticia['id_area']} | "
                f"Nota {noticia['nota']} | "
                f"{noticia['titulo']}"
            )

    conexao.commit()

    return noticias_inseridas


def envio_banco():
    if not NEWS_API_KEY:
        print("ERRO: A chave NEWS_API_KEY não foi encontrada no .env.")
        return

    print("1. Buscando notícias na NewsAPI...")

    artigos = buscar_noticias()

    if not artigos:
        print("Nenhuma notícia foi recebida.")
        return

    print(f"2. {len(artigos)} notícias recebidas.")

    noticias = preparar_noticias(artigos)

    print(
        f"3. {len(noticias)} notícias aprovadas "
        "após análise de nota e área."
    )

    if not noticias:
        print("Nenhuma notícia elegível para inserção.")
        return

    try:
        conexao = mysql.connector.connect(**DB_CONFIG)
        cursor = conexao.cursor()

    except mysql.connector.Error as erro:
        print(f"Erro ao conectar no MySQL: {erro}")
        return

    total_inseridas = 0

    try:
        cursor.execute("""
            SELECT idUsuario, interesse, interesse2, interesse3
            FROM tblUsuario
        """)

        usuarios = cursor.fetchall()

        print(f"4. {len(usuarios)} usuários encontrados.")

        for usuario in usuarios:
            id_usuario = usuario[0]
            interesses = converter_interesses(usuario[1:4])

            print(f"\nProcessando usuário {id_usuario}...")

            selecionadas = selecionar_noticias_usuario(
                cursor,
                id_usuario,
                interesses,
                noticias
            )

            quantidade_interesses = sum(
                1
                for noticia in selecionadas
                if noticia["id_area"] in interesses
            )

            quantidade_outras = (
                len(selecionadas) - quantidade_interesses
            )

            if not selecionadas:
                print(
                    f"   Nenhuma notícia nova disponível "
                    f"para o usuário {id_usuario}."
                )
                continue

            print(
                f"   Notícias das áreas de interesse: "
                f"{quantidade_interesses}"
            )

            print(
                f"   Notícias de outras áreas: "
                f"{quantidade_outras}"
            )

            print(
                f"   Total selecionado: {len(selecionadas)}"
            )

            inseridas = inserir_noticias_usuario(
                cursor,
                conexao,
                id_usuario,
                selecionadas
            )

            total_inseridas += inseridas

            print(
                f"   Total inserido para o usuário "
                f"{id_usuario}: {inseridas}"
            )

    except mysql.connector.Error as erro:
        conexao.rollback()
        print(f"Erro durante o processamento no MySQL: {erro}")

    finally:
        cursor.close()
        conexao.close()

    print(
        f"\n5. Concluído! {total_inseridas} "
        "novas notícias inseridas na tblNoticia."
    )


def processar_notificacoes():
    try:
        resposta = requests.post(
            "http://opencollege-javamail:8081/notificacoes/processar",
            timeout=120
        )

        if resposta.status_code == 200:
            print("6. Notificações processadas pelo JavaMail.")
        else:
            print(
                "Erro ao processar notificações: "
                f"HTTP {resposta.status_code} - {resposta.text}"
            )

    except requests.RequestException as erro:
        print(f"Erro ao comunicar com o JavaMail: {erro}")


if __name__ == "__main__":
    envio_banco()
    processar_notificacoes()
