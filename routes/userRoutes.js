const express = require('express');
const router = express.Router();
const {
  createUser,
  getUsers,
  getUserById,
  textSearchUsers,
  updateUser,
  deleteUser,
} = require('../controllers/userController');

// Text search — must be before /:id to avoid conflict
router.get('/search/text', textSearchUsers);

router.route('/')
  .get(getUsers)         // GET  /api/users
  .post(createUser);     // POST /api/users

router.route('/:id')
  .get(getUserById)      // GET    /api/users/:id
  .put(updateUser)       // PUT    /api/users/:id
  .delete(deleteUser);   // DELETE /api/users/:id

module.exports = router;