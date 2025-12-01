import mongoose from 'mongoose';
const Book = mongoose.model('Book');
const Author = mongoose.model('Author');
const User = mongoose.model('User');

export class BookAnalyticsService {
  /**
   * Get author details with their books and statistics
   */
  async getAuthorWithBooks(authorId: string) {
    const authorWithBooks = await Author.aggregate([
      // Match specific author
      {
        $match: {
          _id: new mongoose.Types.ObjectId(authorId),
        },
      },
      // Lookup books
      {
        $lookup: {
          from: 'books',
          localField: '_id',
          foreignField: 'author',
          as: 'books',
        },
      },
      // Add computed fields
      {
        $addFields: {
          totalBooks: { $size: '$books' },
          averageBookRating: { $avg: '$books.rating' },
          totalRevenue: { $sum: '$books.price' },
        },
      },
      // Shape the output
      {
        $project: {
          _id: 1,
          firstName: 1,
          lastName: 1,
          email: 1,
          totalBooks: 1,
          averageBookRating: 1,
          totalRevenue: 1,
          books: {
            _id: 1,
            title: 1,
            price: 1,
            rating: 1,
            publishDate: 1,
          },
        },
      },
    ]);

    return authorWithBooks[0];
  }

  /**
   * Get books with their author details and review statistics
   */
  async getBookDetails(bookId: string) {
    const bookDetails = await Book.aggregate([
      // Match specific book
      {
        $match: {
          _id: new mongoose.Types.ObjectId(bookId),
        },
      },
      // Lookup author details
      {
        $lookup: {
          from: 'authors',
          localField: 'author',
          foreignField: '_id',
          as: 'authorDetails',
        },
      },
      // Unwind author details (convert array to object)
      {
        $unwind: '$authorDetails',
      },
      // Lookup user details for reviews
      {
        $lookup: {
          from: 'users',
          localField: 'reviews.user',
          foreignField: '_id',
          as: 'reviewUsers',
        },
      },
      // Add computed fields
      {
        $addFields: {
          totalReviews: { $size: '$reviews' },
          averageRating: { $avg: '$reviews.rating' },
          // Map user details to reviews
          reviews: {
            $map: {
              input: '$reviews',
              as: 'review',
              in: {
                $mergeObjects: [
                  '$$review',
                  {
                    user: {
                      $arrayElemAt: [
                        {
                          $filter: {
                            input: '$reviewUsers',
                            as: 'user',
                            cond: { $eq: ['$$user._id', '$$review.user'] },
                          },
                        },
                        0,
                      ],
                    },
                  },
                ],
              },
            },
          },
        },
      },
      // Shape the final output
      {
        $project: {
          _id: 1,
          title: 1,
          description: 1,
          price: 1,
          publishDate: 1,
          genre: 1,
          totalReviews: 1,
          averageRating: 1,
          author: {
            _id: '$authorDetails._id',
            firstName: '$authorDetails.firstName',
            lastName: '$authorDetails.lastName',
            email: '$authorDetails.email',
          },
          reviews: {
            rating: 1,
            comment: 1,
            createdAt: 1,
            user: {
              _id: 1,
              firstName: 1,
              lastName: 1,
              email: 1,
            },
          },
        },
      },
    ]);

    return bookDetails[0];
  }

  /**
   * Get top performing books by rating and reviews
   */
  async getTopBooks(limit: number = 10) {
    return await Book.aggregate([
      // Lookup author details
      {
        $lookup: {
          from: 'authors',
          localField: 'author',
          foreignField: '_id',
          as: 'author',
        },
      },
      // Unwind author array
      {
        $unwind: '$author',
      },
      // Add computed fields
      {
        $addFields: {
          reviewCount: { $size: '$reviews' },
          averageRating: { $avg: '$reviews.rating' },
        },
      },
      // Sort by rating and review count
      {
        $sort: {
          averageRating: -1,
          reviewCount: -1,
        },
      },
      // Limit results
      {
        $limit: limit,
      },
      // Shape output
      {
        $project: {
          _id: 1,
          title: 1,
          price: 1,
          averageRating: 1,
          reviewCount: 1,
          author: {
            _id: 1,
            firstName: 1,
            lastName: 1,
          },
        },
      },
    ]);
  }

  /**
   * Get genre-based statistics
   */
  async getGenreStats() {
    return await Book.aggregate([
      // Unwind genres array
      {
        $unwind: '$genre',
      },
      // Group by genre
      {
        $group: {
          _id: '$genre',
          bookCount: { $sum: 1 },
          averagePrice: { $avg: '$price' },
          averageRating: { $avg: '$rating' },
          totalRevenue: { $sum: '$price' },
          books: {
            $push: {
              _id: '$_id',
              title: '$title',
              rating: '$rating',
              price: '$price',
            },
          },
        },
      },
      // Sort by book count
      {
        $sort: {
          bookCount: -1,
        },
      },
    ]);
  }
}
