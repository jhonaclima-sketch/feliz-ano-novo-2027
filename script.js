      (function () {
        "use strict";
        var reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        /* ---------- Estrelas ---------- */
        var sky = document.getElementById("sky");
        for (var i = 0; i < 130; i++) {
          var s = document.createElement("span");
          s.className = "star";
          var tam = (Math.random() * 2.2 + 1).toFixed(1);
          s.style.width = tam + "px"; s.style.height = tam + "px";
          s.style.left = (Math.random() * 100) + "%";
          s.style.top = (Math.random() * 72) + "%";
          s.style.setProperty("--d", (2 + Math.random() * 3.5).toFixed(2) + "s");
          s.style.animationDelay = (Math.random() * 3).toFixed(2) + "s";
          sky.appendChild(s);
        }

        /* ---------- Fogos de artifício ---------- */
        var canvas = document.getElementById("fogos");
        var ctx = canvas.getContext("2d");
        var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
        function redimensionar() {
          W = window.innerWidth; H = window.innerHeight;
          canvas.width = W * dpr; canvas.height = H * dpr;
          canvas.style.width = W + "px"; canvas.style.height = H + "px";
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        redimensionar();
        window.addEventListener("resize", redimensionar);

        var cores = ["#f6c453", "#ffe9a8", "#ff6b9d", "#5ee7ff", "#a78bfa", "#7dff9a", "#ff9f5a", "#ffffff"];
        var foguetes = [], particulas = [];

        function lancar(xAlvo, yAlvo) {
          var x = typeof xAlvo === "number" ? xAlvo : W * (0.12 + Math.random() * 0.76);
          var y = typeof yAlvo === "number" ? Math.max(70, yAlvo) : H * (0.14 + Math.random() * 0.34);
          foguetes.push({
            x: x + (Math.random() * 60 - 30), y: H + 6,
            tx: x, ty: y,
            cor: cores[Math.floor(Math.random() * cores.length)],
            velocidade: 9 + Math.random() * 3.5
          });
        }
        function explodir(x, y, cor) {
          var total = 70 + Math.floor(Math.random() * 60);
          var anel = Math.random() < 0.35;
          for (var i = 0; i < total; i++) {
            var ang = (Math.PI * 2 * i) / total + Math.random() * 0.08;
            var forca = anel ? 4.6 + Math.random() * 0.7 : 1.2 + Math.random() * 5.2;
            particulas.push({
              x: x, y: y,
              vx: Math.cos(ang) * forca, vy: Math.sin(ang) * forca,
              vida: 1, decaimento: 0.008 + Math.random() * 0.012,
              cor: Math.random() < 0.22 ? "#ffffff" : cor,
              raio: 1.4 + Math.random() * 1.9
            });
          }
        }
        function animar() {
          ctx.clearRect(0, 0, W, H);
          ctx.globalCompositeOperation = "lighter";
          var i, f, p;
          for (i = foguetes.length - 1; i >= 0; i--) {
            f = foguetes[i];
            var dx = f.tx - f.x, dy = f.ty - f.y;
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < f.velocidade * 1.4) {
              explodir(f.tx, f.ty, f.cor);
              foguetes.splice(i, 1);
            } else {
              f.x += (dx / dist) * f.velocidade;
              f.y += (dy / dist) * f.velocidade;
              ctx.beginPath();
              ctx.arc(f.x, f.y, 2.4, 0, Math.PI * 2);
              ctx.fillStyle = f.cor;
              ctx.shadowColor = f.cor; ctx.shadowBlur = 14;
              ctx.fill(); ctx.shadowBlur = 0;
              particulas.push({ x: f.x, y: f.y + 4, vx: (Math.random() - .5) * .6, vy: 1.4,
                vida: .55, decaimento: .05, cor: "#ffd98a", raio: 1.1 });
            }
          }
          for (i = particulas.length - 1; i >= 0; i--) {
            p = particulas[i];
            var px = p.x, py = p.y;
            p.vy += 0.045; p.vx *= 0.985; p.vy *= 0.99;
            p.x += p.vx; p.y += p.vy; p.vida -= p.decaimento;
            if (p.vida <= 0) { particulas.splice(i, 1); continue; }
            ctx.beginPath();
            ctx.moveTo(px, py); ctx.lineTo(p.x, p.y);
            ctx.strokeStyle = p.cor;
            ctx.globalAlpha = Math.max(p.vida, 0);
            ctx.lineWidth = p.raio; ctx.lineCap = "round";
            ctx.stroke(); ctx.globalAlpha = 1;
          }
          requestAnimationFrame(animar);
        }
        requestAnimationFrame(animar);

        function salvaDeFogos(quantidade, duracao) {
          var lancados = 0;
          var intervalo = setInterval(function () {
            lancar();
            if (++lancados >= quantidade) clearInterval(intervalo);
          }, Math.max(60, duracao / quantidade));
        }

        /* Fogos ambiente, discretos */
        if (!reduzMovimento) {
          setTimeout(function () { lancar(); }, 500);
          setTimeout(function () { lancar(); }, 1300);
          setInterval(function () { if (!document.hidden) lancar(); }, 3400);
        }

        /* Clique/toque no céu solta fogo naquele ponto */
        document.addEventListener("pointerdown", function (ev) {
          if (ev.target.closest("button, a, input, textarea, select, label, section")) return;
          lancar(ev.clientX, ev.clientY);
        });

        document.getElementById("btn-fogos").addEventListener("click", function () {
          salvaDeFogos(7, 1400);
        });

        /* ---------- Celebração ---------- */
        var celebracao = document.getElementById("celebracao");
        function celebrar() {
          celebracao.classList.add("ativo");
          salvaDeFogos(reduzMovimento ? 4 : 26, 5200);
        }
        document.getElementById("btn-virada").addEventListener("click", celebrar);
        document.getElementById("btn-mais-fogos").addEventListener("click", function () {
          salvaDeFogos(12, 2400);
        });
        document.getElementById("btn-fechar").addEventListener("click", function () {
          celebracao.classList.remove("ativo");
        });
        celebracao.addEventListener("pointerdown", function (ev) {
          if (ev.target === celebracao) lancar(ev.clientX, ev.clientY);
        });

        /* ---------- Contagem regressiva (meia-noite de Brasília = 03:00 UTC) ---------- */
        var alvo = Date.UTC(2027, 0, 1, 3, 0, 0);
        var el = {
          dias: document.getElementById("dias"),
          horas: document.getElementById("horas"),
          minutos: document.getElementById("minutos"),
          segundos: document.getElementById("segundos")
        };
        var anterior = {};
        function mostrar(chave, valor) {
          var texto = String(valor).padStart(2, "0");
          if (anterior[chave] !== texto) {
            anterior[chave] = texto;
            el[chave].textContent = texto;
            el[chave].classList.remove("tick");
            void el[chave].offsetWidth;
            el[chave].classList.add("tick");
          }
        }
        var jaCelebrou = false;
        function atualizar() {
          var falta = alvo - Date.now();
          if (falta <= 0) {
            mostrar("dias", 0); mostrar("horas", 0); mostrar("minutos", 0); mostrar("segundos", 0);
            if (!jaCelebrou) { jaCelebrou = true; celebrar(); }
            return;
          }
          var seg = Math.floor(falta / 1000);
          mostrar("dias", Math.floor(seg / 86400));
          mostrar("horas", Math.floor(seg % 86400 / 3600));
          mostrar("minutos", Math.floor(seg % 3600 / 60));
          mostrar("segundos", seg % 60);
        }
        atualizar();
        setInterval(atualizar, 250);

        /* ---------- Mensagem editável ---------- */
        var para = document.getElementById("para");
        var de = document.getElementById("de");
        var texto = document.getElementById("texto");
        var whats = document.getElementById("btn-whats");
        var retorno = document.getElementById("retorno");
        var editadoManualmente = false;

        function montarMensagem() {
          var destino = para.value.trim();
          var autor = de.value.trim();
          var msg = (destino ? "Feliz Ano Novo, " + destino + "!" : "Feliz Ano Novo!") +
            "\n\nQue 2027 chegue trazendo saúde, paz, prosperidade e muitos motivos para comemorar. " +
            "Que cada dia do novo ano seja uma nova chance de realizar sonhos e estar perto de quem a gente ama." +
            "\n\nUm brinde ao novo ano! 🥂✨";
          if (autor) msg += "\n\nCom carinho, " + autor + ".";
          return msg;
        }
        function sincronizar() {
          if (!editadoManualmente) texto.value = montarMensagem();
          whats.href = "https://wa.me/?text=" + encodeURIComponent(texto.value);
        }
        para.addEventListener("input", sincronizar);
        de.addEventListener("input", sincronizar);
        texto.addEventListener("input", function () {
          editadoManualmente = true;
          whats.href = "https://wa.me/?text=" + encodeURIComponent(texto.value);
        });
        sincronizar();

        document.getElementById("btn-copiar").addEventListener("click", function () {
          function feito() {
            retorno.textContent = "Mensagem copiada! Agora é só colar onde quiser.";
            salvaDeFogos(3, 700);
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(texto.value).then(feito, function () {
              texto.select(); document.execCommand("copy"); feito();
            });
          } else {
            texto.select(); document.execCommand("copy"); feito();
          }
        });
        whats.addEventListener("click", function () {
          retorno.textContent = "Abrindo o WhatsApp com a sua mensagem pronta…";
        });
      })();
    
