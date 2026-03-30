// O link do seu modelo do Teachable Machine
const URL = "https://teachablemachine.withgoogle.com/models/tXx-kW3qb/";

let model, webcam, labelContainer, maxPredictions;

async function init() {
    // Esconde o botão após clicar e mostra que está carregando
    const btn = document.getElementById("btn-iniciar");
    btn.innerText = "Carregando IA...";
    btn.disabled = true;

    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    // Carrega o modelo
    model = await tmImage.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    // Configura a webcam (Aumentei o tamanho para 350x350 para ficar melhor na tela)
    const flip = true; 
    webcam = new tmImage.Webcam(350, 350, flip);
    await webcam.setup();
    await webcam.play();
    window.requestAnimationFrame(loop);

    // Coloca a câmera no HTML
    document.getElementById("webcam-container").appendChild(webcam.canvas);
    labelContainer = document.getElementById("label-container");
    
    // Some com o botão de iniciar de vez
    btn.style.display = "none";
}

async function loop() {
    webcam.update();
    await predict();
    window.requestAnimationFrame(loop);
}

async function predict() {
    const prediction = await model.predict(webcam.canvas);
    
    let highestProb = 0;
    let bestClass = "";

    // Procura qual gesto tem a maior probabilidade
    for (let i = 0; i < maxPredictions; i++) {
        if (prediction[i].probability > highestProb) {
            highestProb = prediction[i].probability;
            bestClass = prediction[i].className;
        }
    }

    // Mostra o resultado final com a porcentagem
    const porcentagem = (highestProb * 100).toFixed(0);
    labelContainer.innerHTML = `${bestClass}: ${porcentagem}%`;

    // Limpa as classes de cor antigas
    labelContainer.className = "";

    // Verifica o texto do gesto para mudar a cor dinamicamente
    // Usa "includes" para garantir que vai achar a palavra, mesmo com emojis ou espaços
    if (bestClass.includes("JOIN")) {
        labelContainer.classList.add("gesto-joinha");
    } else if (bestClass.includes("ABERTA")) {
        labelContainer.classList.add("gesto-aberta");
    } else if (bestClass.includes("FECHADA")) {
        labelContainer.classList.add("gesto-fechada");
    } else if (bestClass.includes("CORA")) {
        labelContainer.classList.add("gesto-coracao");
    } else {
        labelContainer.classList.add("status-padrao");
    }
}