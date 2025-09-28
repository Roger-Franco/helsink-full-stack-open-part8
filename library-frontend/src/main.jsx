import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
// import { ApolloClient, InMemoryCache } from '@apollo/client';
import { ApolloClient, InMemoryCache, createHttpLink, split } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'
import { getMainDefinition } from '@apollo/client/utilities'
import { GraphQLWsLink } from '@apollo/client/link/subscriptions'
import { createClient } from 'graphql-ws'
import { ApolloProvider } from "@apollo/client/react"; // Atualização da biblioteca
import { HttpLink } from '@apollo/client/link/http';

const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('library-user-token')
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : null,
    }
  }
})

const httpLink = createHttpLink({
  uri: 'http://localhost:4000',
})

const wsLink = new GraphQLWsLink(
  createClient({ url: 'ws://localhost:4000' })
)

const splitLink = split(
  ({ query }) => {
    const definition = getMainDefinition(query)
    return (
      definition.kind === 'OperationDefinition' &&
      definition.operation === 'subscription'
    )
  },
  wsLink,
  authLink.concat(httpLink)
)

const client = new ApolloClient({
  // link: httpLink, // Specify the link for network communication
  // link: new HttpLink({ uri: 'http://localhost:4000' }),
  // link: authLink.concat(httpLink),
   link: splitLink,
  cache: new InMemoryCache(), // Specify the cache for data management
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ApolloProvider client={client}>
    <App />
  </ApolloProvider>
  </React.StrictMode>
);
