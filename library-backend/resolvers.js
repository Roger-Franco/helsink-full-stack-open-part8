const { GraphQLError } = require('graphql')
const jwt = require('jsonwebtoken')
const Person = require('./models/person')
const User = require('./models/user')
const { PubSub } = require('graphql-subscriptions')
const pubsub = new PubSub()

const resolvers = {
  Query: {
    dummy: () => 0,
    bookCount: () => Book.collection.countDocuments(),
    authorCount: () => Author.collection.countDocuments(),
    allAuthors: async () => {
      const authors = await Author.find({})
      // console.log(authors, 'authors')
      return authors
    },
    allBooks: async (root, args) => {
      console.log(args, 'args 187')
      if (args.author) {
        const foundAuthor = await Author.findOne({ name: args.author })
        if (foundAuthor) {
          if (args.genre) {
            return await Book.find({ author: foundAuthor.id, genres: { $in: [args.genre] } }).populate('author')
          }
          return await Book.find({ author: foundAuthor.id }).populate('author')
        }
        return null
      }

      if (args.genre) {
        return Book.find({ genres: { $in: [args.genre] } }).populate('author')
      }

      return Book.find({}).populate('author')
    },
    me: (root, args, context) => {
      return context.currentUser
    }
  },
  Mutation: {
    addBook: async (root, args, context) => {
      const bookExist = await Book.findOne({ title: args.title })
      const authorExist = await Author.findOne({ name: args.author.name })
      const currentUser = context.currentUser

      if (!currentUser) {
        throw new GraphQLError("not authenticated")
      }

      if (bookExist) {
        throw new GraphQLError('Book already exists', {
          invalidArgs: args.title,
        })
      }

      if (!authorExist) {
        const author = new Author({ ...args.author })
        try {
          await author.save()
        } catch (error) {
          throw new GraphQLError(error.message, {
            invalidArgs: args,
          })
        }
      }

      const authorExist2 = await Author.findOne({ name: args.author.name })
      const book = new Book({ ...args, author: authorExist2 })

      try {
        await book.save()
      } catch (error) {
        throw new GraphQLError(error.message, {
          invalidArgs: args,
        })
      }
      pubsub.publish('BOOK_ADDED', { bookAdded: book })
      return book
    },
    addAuthor: async (root, args) => {
      try {
        const author = new Author({ ...args })
        await author.save()
        return author
      } catch (error) {
        throw new GraphQLError('Saving author failed', {
          extensions: {
            code: 'BAD_USER_INPUT',
            invalidArgs: args.name,
            error
          }
        })
      }
    },
    editAuthor: async (root, args, context) => {

      const author = await Author.findOne({ name: args.name })
      const currentUser = context.currentUser

      console.log(currentUser, 'currentUser - 292')

      if (!currentUser) {
        throw new GraphQLError("not authenticated")
      }

      if (!author) {
        return null
      }

      await Author.updateOne({ name: args.name }, { $set: { born: args.setBornTo } })
      return await Author.findOne({ name: args.name })
    },
    createUser: (root, args) => {
      const user = new User({ username: args.username, favoriteGenre: args.favoriteGenre })
      // const user = new User({ username: args.username, favoriteGenre: args.favoriteGenre })

      return user.save()
        .catch(error => {
          throw new GraphQLError(error.message, {
            invalidArgs: args,
          })
        })
    },
    login: async (root, args) => {
      const user = await User.findOne({ username: args.username })

      if (!user || args.password !== 'secret') {
        throw new GraphQLError('wrong credentials', {
          extensions: { code: 'BAD_USER_INPUT' }
        })
      }

      const userForToken = {
        username: user.username,
        id: user._id,
      }

      return { value: jwt.sign(userForToken, JWT_SECRET) }
    },
  },
  Subscription: {
    bookAdded: {
      subscribe: () => pubsub.asyncIterableIterator('BOOK_ADDED')
    },
  },
}

module.exports = resolvers