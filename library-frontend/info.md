npm install @apollo/client graphql


=> Main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import { ApolloClient, InMemoryCache } from '@apollo/client';
import { ApolloProvider } from "@apollo/client/react"; // Atualização da biblioteca
import { HttpLink } from '@apollo/client/link/http';

const client = new ApolloClient({
  // link: httpLink, // Specify the link for network communication
  link: new HttpLink({ uri: 'http://localhost:4000' }),
  cache: new InMemoryCache(), // Specify the cache for data management
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ApolloProvider client={client}>
    <App />
  </ApolloProvider>
  </React.StrictMode>
);


npm install rxjs 