# Sprint Mobile - Comparador e Buscador de Especificações de Pickups

Este projeto é uma solução completa composta por um aplicativo mobile desenvolvido em **React Native** com **Expo** e uma API backend desenvolvida em **Node.js** com **TypeScript** e **SQLite**. A aplicação permite que os usuários busquem especificações técnicas detalhadas de pickups, façam comparações completas de equipamentos/desempenho e gerenciem históricos e preferências.

> [!NOTE]
> **Simulação de Web Scraping:** Esta API backend simula a nossa futura solução de coleta automatizada de dados (Web Scraper de fichas técnicas de concorrentes), que ainda está em desenvolvimento. Por enquanto, o banco de dados é populado com dados cadastrados com base nas informações oficiais e fictícias de picapes disponibilizadas pela Ford para a validação do desafio.

---

## 🎯 Alinhamento com o Desafio (Inteligência Competitiva Automotiva)

Este projeto foi desenvolvido sob medida para solucionar o **Desafio 01 - Inteligência Competitiva Automotiva** proposto pela Ford. A solução atende diretamente a todos os direcionais estabelecidos e adiciona recursos diferenciais:

### 1. Entrada Simples e Busca Flexível (Direcional do Projeto)
* **No Aplicativo**: A tela de busca ([search.tsx](file:///c:/Users/victo/Desktop/Projetos/sprint-mobile/sprint-mobile-frontend/src/app/(tabs)/search.tsx)) oferece campos simples para o usuário digitar **Marca**, **Modelo** e **Versão**.
* **Filtros por Equipamento/Atributo**: O usuário pode definir livremente quais itens tecnológicos ou mecânicos deseja pesquisar selecionando *Chips de Multi-seleção* interativos (ex: `SYNC 4`, `Fox Live Valve`, `Câmera 360`, `Motor V8`) ou digitando um atributo livre na entrada complementar.

### 2. Saída Padronizada e Ficha Técnica Consistente
* **Formato Unificado**: Independentemente de qual picape seja buscada, o resultado retorna em uma lista estruturada e padronizada de categorias técnicas ([[id].tsx](file:///c:/Users/victo/Desktop/Projetos/sprint-mobile/sprint-mobile-frontend/src/app/result/[id].tsx)):
  * *Motorização e Desempenho*
  * *Dimensões e Capacidades*
  * *Suspensão e Off-Road*
  * *Tecnologia e Segurança*
* **Banco de Dados Relacional**: No backend ([vehicles.controller.ts](file:///c:/Users/victo/Desktop/Projetos/sprint-mobile/sprint-mobile-backend/src/controllers/vehicles.controller.ts)), as especificações técnicas são mapeadas e salvas sob o mesmo padrão no banco SQLite utilizando TypeORM, garantindo consistência relacional na API.

### 3. Explicitação de Dados Ausentes
* **Vazio / Não Disponível**: O regulamento do desafio exige que itens ausentes ou inexistentes fiquem explícitos.
* **No Backend**: Caso um veículo buscado não possua determinado equipamento na base, ou caso a marca/modelo digitada não exista no banco de dados, o backend gera um mock padronizado preenchendo as chaves com a string `"vazio / não disponível"` ([raptor.mock.ts](file:///c:/Users/victo/Desktop/Projetos/sprint-mobile/sprint-mobile-backend/src/data/raptor.mock.ts)).
* **No Frontend**: A interface renderiza esses campos em **vermelho e itálico**, chamando a atenção do analista competitivo imediatamente para a ausência daquela especificação no concorrente.

### 4. Comparador Lado a Lado (Comparabilidade)
* O aplicativo permite selecionar até dois veículos da listagem de busca e exibe-os em colunas paralelas ([compare.tsx](file:///c:/Users/victo/Desktop/Projetos/sprint-mobile/sprint-mobile-frontend/src/app/result/compare.tsx)). O layout alinha as linhas equivalentes de cada categoria lado a lado, facilitando a identificação imediata de lacunas de equipamentos entre a Ranger Raptor e suas rivais.

### 5. Gabarito de Validação (Ford Ranger Raptor)
* O banco de dados do sistema possui as especificações completas e oficiais da **Ford Ranger Raptor** cadastrados como padrão (incluindo suspensão *Fox Live Valve*, multimídia *SYNC 4*, motorização, etc.).
* A base conta com o cadastro de seus concorrentes diretos para validação:
  * **Toyota Hilux GR-Sport 2.8 Diesel**
  * **Volkswagen Amarok Extreme 3.0 V6**
  * **Chevrolet S10 High Country 2.8 Diesel**
  * **Nissan Frontier PRO-4X 2.3 Bi-Turbo**
  * **Mitsubishi L200 Triton Sport HPE-S**
  * **Ford F-150 Lariat 5.0 V8**
  * **RAM 1500 Rebel 5.7 V8 HEMI**

### 6. Recursos Extras e Diferenciais
* **Exportação para PDF**: O analista competitivo pode exportar a ficha de um veículo ou a tela comparativa lado a lado em PDF gerado dinamicamente para compartilhar relatórios diretamente do dispositivo móvel.
* **Persistência de Histórico**: O aplicativo salva localmente (com `AsyncStorage`) as últimas pesquisas, visualizações e comparativos feitos pelo usuário autenticado.
* **Logs de Pesquisa**: O backend grava no banco cada ação de busca (`BUSCA_VEICULO`) e filtros aplicados, permitindo futura auditoria ou inteligência de dados sobre o que os analistas estão buscando.
* **Autenticação Segura (JWT) & Testes Automatizados (Jest)** presentes no frontend e backend.

---

## 👥 Integrantes do Grupo

* **Guilherme Oliveira** – RM 558797
* **Matheus Dantas** – RM 558804
* **Rafael Panhoca** – RM 555014
* **Silas Alves** – RM 555020
* **Victor Rodriguez** – RM 559094

---

## 🏗️ Arquitetura do Projeto

O repositório é dividido em dois diretórios principais:

1. **`sprint-mobile-backend`**: API RESTful construída com Express, TypeScript e SQLite (TypeORM).
2. **`sprint-mobile-frontend`**: Aplicativo móvel construído em React Native usando a SDK 54 do Expo.

---

## 🚀 Principais Funcionalidades

1. **Autenticação Segura**:
   - Cadastro de novos usuários e Login integrado com token JWT.
   - Proteção de sessões expiradas com logout reativo via interceptadores do Axios.

2. **Buscador Avançado de Equipamentos (Filtro por Chips)**:
   - Interface interativa com multi-seleção de itens técnicos (ex: `SYNC 4`, `Fox Live Valve`, `Câmera 360`, `Motor V8`, `Tração 4x4`).
   - Busca livre complementar.

3. **Comparador Lado a Lado**:
   - Seleção e comparação detalhada das fichas técnicas de múltiplos veículos simultaneamente.

4. **Histórico Integrado de Pesquisas e Visualizações**:
   - Persistência e atalhos rápidos para buscas e visualizações anteriores do usuário.

5. **Suporte a Tema Claro e Escuro (Dark Mode)**:
   - Troca dinâmica de temas no aplicativo com persistência local.

---

## 🛠️ Tecnologias Utilizadas

### Backend
- **Linguagem/Runtime**: Node.js & TypeScript
- **Framework**: Express
- **Banco de Dados**: SQLite com persistência via TypeORM
- **Validação de Schemas**: Zod
- **Testes**: Jest e ts-jest

### Frontend (Mobile)
- **Framework Principal**: React Native com Expo (SDK 54)
- **Navegação**: Expo Router (Tabs & Stack)
- **Gerenciamento de Estado**: React Context API (`AuthContext` e `ThemeContext`)
- **Requisições e Cache**: Axios e TanStack Query (React Query)
- **Armazenamento Local**: AsyncStorage (tokens, tema e histórico)
- **Estilização**: Vanilla StyleSheet
- **Ícones**: Ionicons (@expo/vector-icons)

---

## 📦 Instalação e Execução (Fácil Execução Acadêmica)

> [!IMPORTANT]
> **Nota de Avaliação Acadêmica:** Para fins de simplificação e para garantir o funcionamento imediato ("out-of-the-box"), o projeto foi adaptado para utilizar um banco de dados **SQLite local** (gerado em arquivo `database.sqlite` na raiz do backend) e configurações fixas (porta 3000, JWT Secret e endpoints apontando para `localhost`). **Nenhuma configuração de arquivo `.env` ou instalação de PostgreSQL é necessária.**

### Pré-requisitos
- Node.js (v18 ou superior)
- Emulador Android/iOS configurado no computador ou versão Web (pressionando `w` no terminal do Expo)

---

### 1. Inicializando o Backend

1. Navegue até a pasta do backend:
   ```bash
   cd sprint-mobile-backend
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Inicie o servidor do backend em modo de desenvolvimento (ou com `npm start`):
   ```bash
   npm run dev
   ```
   *Nota: O backend criará o arquivo `database.sqlite` e realizará o seed automático dos veículos padrão (incluindo a Ford Ranger Raptor e suas concorrentes) na primeira inicialização.*

---

### 2. Inicializando o Frontend (Mobile)

1. Navegue até a pasta do frontend (abra um novo terminal):
   ```bash
   cd sprint-mobile-frontend
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Inicie o servidor do Expo:
   ```bash
   npm start
   ```

5. Abra o aplicativo:
   - Escaneie o QR Code exibido no terminal utilizando o aplicativo **Expo Go** (no Android) ou a Câmera (no iOS).
   - Para rodar no emulador, pressione `a` para Android ou `i` para iOS.
   - Para rodar na versão web, pressione `w`.

---

## 🧪 Rodando os Testes

Ambos os projetos possuem suítes de testes unitários desenvolvidas com Jest.

### Testes do Backend
Para executar a suíte de testes do backend, navegue até a pasta `sprint-mobile-backend` e rode:
```bash
npm test
```

### Testes do Frontend (Mobile)
Para executar os testes do aplicativo móvel, navegue até a pasta `sprint-mobile-frontend` e rode:
```bash
npm test
```
