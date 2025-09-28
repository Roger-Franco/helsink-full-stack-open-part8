import { useQuery } from "@apollo/client/react";
import { ALL_BOOKS } from '../queries';
import { useState } from 'react';
import { useEffect } from 'react';

const Books = (props) => {
  const [books, setBooks] = useState([])
  const [filteredBooks, setFilteredBooks] = useState([])
  const [genres, setGenres] = useState([])
  const [selectedGenre, setSelectedGenre] = useState('')
  const result = useQuery(ALL_BOOKS)
  // console.log(result, 'result - ALL_BOOKS')
  

  console.log(result, 'result')
  // const books = result.data.allBooks
  console.log(books, 'books')

  // const allGenres = []
  // books.forEach((book) => {
  //   book.genres.forEach((genre) => {
  //     if (!allGenres.includes(genre)) {
  //       allGenres.push(genre)
  //     }
  //   })
  // })
  // console.log(allGenres, 'allGenres')
  // console.log(genre, 'genre')

 useEffect(() => {
    if (result.data) {
      const allBooks = result.data.allBooks
      setBooks(allBooks)
      let genres = ['All genres']
      allBooks.forEach((element) => {
        element.genres.forEach((g) => {
          if (genres.indexOf(g) === -1) {
            genres.push(g)
          }
        })
      })
      setGenres(genres)
      setSelectedGenre('All genres')
    }
  }, [result])

  useEffect(() => {
    if (selectedGenre === 'All genres') {
      setFilteredBooks(books)
    } else {
      setFilteredBooks(
        books.filter((b) => b.genres.indexOf(selectedGenre) !== -1)
      )
    }
  }, [books, selectedGenre])

  if (!props.show) {
    return null
  }

  if (result.loading)  {
    return <div>loading...</div>
  }

  return (
    <div>
      <h2>books</h2>

      <table>
        <tbody>
          <tr>
            <th></th>
            <th>author</th>
            <th>published</th>
          </tr>
          {filteredBooks.map((a) => (
            <tr key={a.title}>
              <td>{a.title}</td>
              <td>{a.author.name}</td>
              <td>{a.published}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        {genres.length > 0 &&
          genres.map((g) => (
            <span style={{paddingRight: 10}} key={g}>

            <button onClick={() => setSelectedGenre(g)} key={g}>
              {g}
            </button>
            </span>
          ))}
      </div>
    </div>
  )
}

export default Books
