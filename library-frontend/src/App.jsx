import { useState } from "react";
import Authors from "./components/Authors";
import Books from "./components/Books";
import NewBook from "./components/NewBook";
import { useApolloClient, useSubscription } from "@apollo/client/react";
import Recommended from './components/Recommended';
import { useEffect } from 'react';
// import { useQuery } from "@apollo/client/react";
// import { ALL_AUTHORS } from './queries';

export const updateCache = (cache, query, addedBook) => {
  // helper that is used to eliminate saving same person twice
  const uniqByName = (a) => {
    let seen = new Set()
    return a.filter((item) => {
      let k = item.name
      return seen.has(k) ? false : seen.add(k)
    })
  }

  cache.updateQuery(query, ({ allBooks }) => {
    return {
      allBooks: uniqByName(allBooks.concat(addedBook)),
    }
  })
}

const App = () => {
  const [token, setToken] = useState(null)

  const [page, setPage] = useState("authors");
  const client = useApolloClient()

  // const result = useQuery(ALL_AUTHORS)
  // console.log(result, 'result')

  useEffect(() => {
    setToken(localStorage.getItem('library-user-token'))
  }, [setToken])

  // if (!token) {
    // return (
    //   <div>
    //     {/* <Notify errorMessage={errorMessage} /> */}
    //     <h2>Login</h2>
    //     {/* <LoginForm
    //       setToken={setToken}
    //       setError={notify}
    //     /> */}
    //   </div>
    // )
  // }

  const logout = () => {
    setToken(null)
    localStorage.clear()
    client.resetStore()
  }

  useSubscription(BOOK_ADDED, {
    onData: ({ data, client }) => {
      const addedBook = data.data.bookAdded
      notify(`${addedBook.name} added`)
      updateCache(client.cache, { query: ALL_BOOKS }, addedBook)

      client.cache.updateQuery({ query: ALL_BOOKS }, ({ allBooks }) => {
        return {
          allBooks: allBooks.concat(addedBook),
        }
      })
    }
  })

  console.log(token, 'token 28888')
  console.log(page, 'page 444444')
  
  return (
    <div>
      <div>
        <button onClick={() => setPage("authors")}>authors</button>
        <button onClick={() => setPage("books")}>books</button>
        <button onClick={() => setPage("add")}>{token ? "add book" : "login to add book"}</button>
        {token !== null && 
        <>
        <button onClick={() => setPage('recommended')}>recommended</button>
        <button onClick={logout}>logout</button>
        </>
        }
      </div>

      <Authors token={token} show={page === "authors"} />

      <Books show={page === "books"} />

      <NewBook setToken={setToken} token={token} show={page === "add"} />
      {token !== null &&
      <Recommended
        show={page === 'recommended'} />
      }

    </div>
  );
};

export default App;
