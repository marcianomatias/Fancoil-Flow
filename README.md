# Fancoil Flow Calculator 🌬️

Uma ferramenta técnica avançada para engenheiros de HVAC e técnicos de balanceamento de ar, projetada para calcular a vazão de ar em Fancoils e Unidades de Tratamento de Ar (UTAs) de forma rápida e precisa.

## 🚀 Recursos Principais

- **Cálculo Técnico de Vazão**: Baseado na velocidade média e área da serpentina.
- **Análise por IA (Gemini)**: Tire uma foto da sua folha de medição ou da serpentina e a IA extrai automaticamente as dimensões e os pontos de velocidade.
- **Modo Offline (PWA)**: Funciona sem internet em casas de máquinas e subsolos. Pode ser instalado como um app nativo no Android, iOS e Desktop.
- **Histórico Local**: Salva suas últimas 10 medições automaticamente no dispositivo.
- **Relatórios Rápidos**: Gere um resumo em texto e copie para o WhatsApp ou E-mail com um clique.
- **Interface Responsiva**: Design otimizado para uso em campo com uma mão.

## 🛠️ Tecnologias Utilizadas

- **React 18** + **TypeScript**
- **Vite** (Build System)
- **Tailwind CSS** (Styling)
- **Lucide React** (Icons)
- **Framer Motion** (Animations)
- **Google Gemini API** (IA Vision)
- **Vite PWA Plugin** (Service Workers & Manifest)

## 📦 Como Instalar (Desenvolvimento)

1. Clone o repositório:
   ```bash
   git clone https://github.com/seu-usuario/fancoil-flow.git
   ```
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Configure sua chave da API do Gemini no arquivo `.env`:
   ```env
   VITE_GEMINI_API_KEY=sua_chave_aqui
   ```
4. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

## 📱 Instalação como App (PWA)

Este app é um **Progressive Web App**. Para instalar:
- **Android**: Abra no Chrome e clique em "Instalar Aplicativo".
- **iOS**: Abra no Safari, toque em "Compartilhar" e "Adicionar à Tela de Início".
- **Desktop**: Clique no ícone de instalação na barra de endereços do Chrome/Edge.

---
Desenvolvido por Marciano Matias - HVAC Engineering.
