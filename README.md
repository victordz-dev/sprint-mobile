# Sprint Mobile - Comparador e Buscador de Especificações de Pickups

Este projeto é uma solução completa composta por um aplicativo mobile desenvolvido em **React Native** com **Expo** e uma API backend desenvolvida em **Node.js** com **TypeScript** e **PostgreSQL**. A aplicação permite que os usuários busquem especificações técnicas detalhadas de pickups, façam comparações completas de equipamentos/desempenho e gerenciem históricos e preferências.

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

1. **`sprint-mobile-backend`**: API RESTful construída com Express, TypeScript e PostgreSQL (TypeORM).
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
- **Banco de Dados**: PostgreSQL com persistência via TypeORM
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

## 📦 Instalação e Execução

### Pré-requisitos
- Node.js (v18 ou superior)
- PostgreSQL (ou container Docker rodando um banco Postgres)
- Expo Go instalado no smartphone (para rodar via QR Code) ou Emulador Android/iOS configurado no computador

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

3. Configure o arquivo `.env`:
   - Copie o arquivo de exemplo:
     ```bash
     cp .env.example .env
     ```
   - Abra o arquivo `.env` gerado e preencha as variáveis de ambiente com os dados do seu banco de dados PostgreSQL. Exemplo:
     ```env
     PORT=3000
     DB_URL=postgres://seu_usuario:sua_senha@localhost:5432/nome_do_banco
     JWT_SECRET=sua_chave_secreta_jwt
     ```

4. Inicie o servidor do backend em modo de desenvolvimento:
   ```bash
   npm run dev
   ```
   *Nota: O backend está configurado para realizar o seed automático dos veículos (`seedVehicles()`) no banco de dados assim que a conexão for estabelecida com sucesso pela primeira vez.*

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

3. Configure o arquivo `.env`:
   - Copie o arquivo de exemplo:
     ```bash
     cp .env.example .env
     ```
   - Abra o arquivo `.env` gerado e insira a URL da API do backend com o IP local da sua máquina (necessário para rodar em dispositivos móveis físicos/emuladores):
     ```env
     EXPO_PUBLIC_API_URL=http://192.168.x.x:3000
     ```

4. Inicie o servidor do Expo:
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
