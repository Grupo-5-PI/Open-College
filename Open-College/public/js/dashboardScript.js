async function carregarMenuDashboards(){
    let menuDashboards = document.getElementsByClassName('menu-headers')[0];
    let localizacao = window.location.pathname.split("/").pop();

    if(localizacao == "dashGeral.html" && sessionStorage.TIPO_USUARIO == "Gerente de Marketing"){
        window.location = "./dashPerfil.html";
    }

    menuDashboards.innerHTML = '';
    console.log("oi teste")

    if(sessionStorage.TIPO_USUARIO == "Investidor"){

        
        for(let i = 1; i <= 6; i++){

            let ativo = '';
            let dashboard;
            if(i == 1){
                dashboard = "Geral";
                if(localizacao == "dashGeral.html")
                    ativo = "active";
            } else if(i == 2){
                dashboard = "Perfil";
                if(localizacao == "dashPerfil.html")
                    ativo = "active";
            } else if(i == 3){
                dashboard = "Demanda";
                if(localizacao == "dashDemanda.html")
                    ativo = "active";
            } else if(i == 4){
                dashboard = "Regiao";
                if(localizacao == "dashRegiao.html")
                    ativo = "active";
            } else if(i == 5){
                dashboard = "Tendencia";
                if(localizacao == "dashTendencia.html")
                    ativo = "active";
            } else if(i == 6){
                dashboard = "+";
                ativo = "btn-add ";
                if(localizacao == "dashPersonalizada.html")
                    ativo += "active";
            }
            
            menuDashboards.innerHTML += `
                <button class="buttons-header ${ativo}" onclick="mudarDashboard('${dashboard}')">
                    ${dashboard}
                </button>
            `;

        }
        
    } else if(sessionStorage.TIPO_USUARIO == "Gerente de Marketing"){

        for(let i = 1; i <= 3; i++){

            let ativo = '';
            let dashboard;
            if(i == 1){
                dashboard = "Perfil";
                if(localizacao == "dashPerfil.html")
                    ativo = "active";
            } else if(i == 2){
                dashboard = "Regiao";
                if(localizacao == "dashRegiao.html")
                    ativo = "active";
            } else if(i == 3){
                dashboard = "+";
                ativo = "btn-add "
                if(localizacao == "dashPersonalizada.html")
                    ativo += "active";
            }
            
            menuDashboards.innerHTML += `
                <button class="buttons-header ${ativo}" onclick="mudarDashboard('${dashboard}')">
                    ${dashboard}
                </button>
            `;
            
        }
        
    }
    let idUsuario = sessionStorage.ID_USUARIO;
    if (idUsuario) {
        try {
            let res = await fetch(`/dashboard/salvas/${idUsuario}`);
            if (res.status === 200) {
                let abas = await res.json();
                
                abas.forEach(aba => {
                    let ativo = '';
                    if (window.location.search.includes(`id=${aba.idDash}`)) {
                        ativo = 'active';
                    }

                    menuDashboards.innerHTML += `
                        <button class="buttons-header ${ativo}" onclick="window.location = 'dashPersonalizada.html?id=${aba.idDash}'">
                            ${aba.nomeDash}
                        </button>
                    `;
                });
            }
        } catch (erro) {
            console.error("Erro ao carregar abas salvas no menu:", erro);
        }
    }
}


window.onload = function(){
    carregarMenuDashboards();
};

function mudarDashboard(dashboard){

    if(dashboard == "Geral"){
        if(sessionStorage.TIPO_USUARIO == "Investidor")
            window.location =  './dashGeral.html';
    }
    else if(dashboard == "Perfil"){
        window.location = './dashPerfil.html';
    }
    else if(dashboard == "Demanda"){
        if(sessionStorage.TIPO_USUARIO == "Investidor")
            window.location = './dashDemanda.html';
    }
    else if(dashboard == "Regiao"){
        window.location = 'dashRegiao.html';
    }
    else if(dashboard == "Tendencia"){
        if(sessionStorage.TIPO_USUARIO == "Investidor")
            window.location = 'dashTendencia.html';
    }
    else if(dashboard == "+"){
            window.location = 'dashPersonalizada.html'
    }

    carregarMenuDashboards();
    
}

async function buscarDadosKpi(dashboard, kpi){
    // Passar nessa variável os filtros que existem na dashboard e o id da kpi
    // Todas as KPIs devem seguir a mesma rota até a controller, e dentro da controller 
    // ser encaminhada para uma model específica com base no id da kpi
    // buscarDadosKpi() -> routes/dashboard/buscarDadosKpi() -> controlleres/dashboardController/buscarDadosKpi() -> models/dashboardModel/buscarDadosKpi{KPI escolhida}()
    // na model seguir o padrão de nomeação: buscarDadosKpi{NomeDaDash}{NomeDaKpi}
    let parametros;

    if (dashboard == "Geral") {

        parametros = {
            dashboardParam: dashboard,
            kpiParam: kpi,
            anoParam: document.querySelector('.filtro-ano').value
        };

    } else if (dashboard == "Perfil") {

    } else if (dashboard == "Demanda") {

    }
    else if (dashboard == "Região") {
        parametros = {
            dashboardParam: dashboard,
            kpiParam: kpi,
            regiaoParam: document.getElementById("regiao_filtro_regiao").value,
            anoParam: document.getElementById("regiao_filtro_ano").value
        };
    } else if(dashboard == "Tendência"){
        
        let anoInicio = document.getElementById("filtro-inicio").value;
        let anoFim = document.getElementById("filtro-fim").value;

        if(anoInicio > anoFim){
            return "Intervalo inválido";
        }
        
        parametros = {
            dashboardParam: dashboard,
            kpiParam: kpi,
            // graduacaoParam: document.getElementById("filtro_graduacao").value,
            anoParam: anoInicio,
            anoFimParam: anoFim
        }

    }

    let retorno = await fetch(`/dashboard/buscarDadosKpi/${JSON.stringify(parametros)}`);

    if(retorno.status == 200)
        return retorno;
    else if(retorno.status == 204)
        return "204";
    else if(retorno.status == 500)
        return "500";

}

async function buscarDadosGrafico(dashboard, grafico){

    // Passar nessa variável os filtros que existem na dashboard e o id do gráfico
    // Todos os gráficos devem seguir a mesma rota até a controller, e dentro da controller 
    // ser encaminhada para uma model específica com base no id do gráfico
    // buscarDadosGrafico() -> routes/dashboard/buscarDadosGrafico() -> controlleres/dashboardController/buscarDadosGrafico() -> models/dashboardModel/buscarDadosGrafico{Grafico escolhida}()
    // na model seguir o padrão de nomeação: buscarDadosGrafico{NomeDaDash}{NomeDoGrafico}
    let parametros;
    
    if(dashboard == "Geral"){
       
        parametros = {
            dashboardParam: dashboard,
            graficoParam: grafico,
            anoParam: document.querySelector('.filtro-ano').value
        };
        
    } else if(dashboard == "Perfil"){

    } else if(dashboard == "Demanda"){

    }
    else if(dashboard == "Região"){
        parametros = {
            dashboardParam: dashboard,
            graficoParam: grafico,
            regiaoParam: document.getElementById("regiao_filtro_regiao").value,
            anoParam: document.getElementById("regiao_filtro_ano").value
        };
    } else if(dashboard == "Tendência"){

        let anoInicio = document.getElementById("filtro-inicio").value;
        let anoFim = document.getElementById("filtro-fim").value;

        if(anoInicio > anoFim){
            return "Intervalo inválido";
        }
        
        parametros = {
            dashboardParam: dashboard,
            graficoParam: grafico,
            anoParam: anoInicio,
            anoFimParam: anoFim
        }
        
    }

    let retorno = (await fetch(`/dashboard/buscarDadosGrafico/${encodeURIComponent(JSON.stringify(parametros))}`));

    if(retorno.status == 200)
        return retorno;
    else if(retorno.status == 204)
        return "204";
    else if(retorno.status == 500)
        return "500";
    
}
