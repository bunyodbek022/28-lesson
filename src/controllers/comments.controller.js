/*
example comment
{
  "id": "1",
  "post_id": "1",
  "author_id": "user2",
  "content": "This is a comment on the post.",
  "created_at": "2023-10-01T12:00:00Z",
  "updated_at": "2023-10-01T12:00:00Z"
}
*/

import { db } from "../helpers/index.js"
import { v4 as uuidv4 } from "uuid"
import { commentfile, userfile, postfile } from "../helpers/index.js"

export const commentsController = {
  // CREATE
  create: async function (req, res, next) {
  try {
    const { content, post_id, author_id } = req.body

    // validation
    if (!content || !post_id || !author_id) {
      return res
        .status(400)
        .send({ message: "content, post_id, author_id are required!" })
    }

    // commentlar
    const comments = await db.read(commentfile)

    // user check
    const users = await db.read(userfile)
    const authorExists = users.find((user) => user.id === author_id)
    if (!authorExists) {
      return res.status(400).send({ message: "Author not found!" })
    }

    // post check
    const posts = await db.read(postfile)
    const postExists = posts.find((post) => post.id === post_id)
    if (!postExists) {
      return res.status(400).send({ message: "Post not found!" })
    }

    // new comment
    const id = uuidv4()
    const newComment = {
      id,
      post_id,
      author_id,
      content,
      created_at: new Date(),
      updated_at: new Date(),
    }

    comments.push(newComment)
    await db.write(commentfile, comments)

    res.status(201).send(newComment)
  } catch (error) {
    next(error)
  }
},
  // GET ALL
  find: async function (req, res, next) {
    try {
      const comments = await db.read(commentfile)
      res.send(comments)
    } catch (error) {
      next(error)
    }
  },

  // GET ONE
  findOne: async function (req, res, next) {
    try {
      const { id } = req.params
      const comments = await db.read(commentfile)
      const comment = comments.find((c) => c.id === id)
      if (!comment) {
        return res.status(404).send({ message: "Comment not found" })
      }
      res.send(comment)
    } catch (error) {
      next(error)
    }
  },

  // UPDATE
  update: async function (req, res, next) {
    try {
      const { id } = req.params
      const body = req.body

      const comments = await db.read(commentfile)
      const index = comments.findIndex((c) => c.id === id)

      if (index === -1) {
        return res.status(404).send({ message: "Comment not found" })
      }

      comments[index] = {
        ...comments[index],
        ...body,
        updated_at: new Date(),
      }

      await db.write(commentfile, comments)

      res.send(comments[index])
    } catch (error) {
      next(error)
    }
  },

  // DELETE
  remove: async function (req, res, next) {
    try {
      const { id } = req.params

      const comments = await db.read(commentfile)
      const index = comments.findIndex((c) => c.id === id)

      if (index === -1) {
        return res.status(404).send({ message: "Comment not found" })
      }

      const deleted = comments.splice(index, 1)
      await db.write(commentfile, comments)

      res.send({ message: "Deleted successfully", comment: deleted[0] })
    } catch (error) {
      next(error)
    }
  },
}
