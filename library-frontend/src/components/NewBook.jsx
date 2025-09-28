import { useState } from 'react'
import { useMutation } from "@apollo/client/react";
import { ALL_AUTHORS, ALL_BOOKS, CREATE_BOOK } from '../queries'
import LoginForm from './LoginForm';

const NewBook = (props) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [published, setPublished] = useState(0)
  const [genre, setGenre] = useState('')
  const [genres, setGenres] = useState([])
  // const [createBook] = useMutation(CREATE_BOOK)
  const [createBook] = useMutation(CREATE_BOOK, {
    refetchQueries: [{ query: ALL_BOOKS }, {query: ALL_AUTHORS} ],
    update: (cache, response) => {
      updateCache(cache, { query: ALL_BOOKS }, response.data.addBook)
    //   cache.updateQuery({ query: ALL_BOOKS }, ({ allBooks }) => {
    //     return {
    //       allBooks: allBooks.concat(response.data.addBook),
    //     }
    //   })
    },
  })

  if (!props.show) {
    return null
  }

  if(props.token === null) {
      return (
      <div>
        {/* <Notify errorMessage={errorMessage} /> */}
        <h2>Login</h2>
        <LoginForm
          setToken={props.setToken}
          // setError={notify}
        />
      </div>
    )
  }


  const submit = async (event) => {
    event.preventDefault()

    createBook({ variables: { title, author, published, genres } })
    console.log('add book...')

    setTitle('')
    setPublished('')
    setAuthor('')
    setGenres([])
    setGenre('')
  }

  const addGenre = () => {
    setGenres(genres.concat(genre))
    setGenre('')
  }

  return (
    <div>
      <form onSubmit={submit}>
        <div>
          title
          <input
            value={title}
            onChange={({ target }) => setTitle(target.value)}
          />
        </div>
        <div>
          author
          <input
            value={author}
            onChange={({ target }) => setAuthor(target.value)}
          />
        </div>
        <div>
          published
          <input
            type="number"
            value={published}
            // onChange={({ target }) => setPublished(Number(target.value))}
            onChange={({ target }) => setPublished(+target.value)}
          />
        </div>
        <div>
          <input
            value={genre}
            onChange={({ target }) => setGenre(target.value)}
          />
          <button onClick={addGenre} type="button">
            add genre
          </button>
        </div>
        <div>genres: {genres.join(' ')}</div>
        <button type="submit">create book</button>
      </form>
    </div>
  )
}

export default NewBook