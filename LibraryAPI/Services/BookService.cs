using LibraryAPI.Data;
using LibraryAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace LibraryAPI.Services
{
    public class BookService : IBookService
    {
        private readonly AppDbContext _db;
        public BookService(AppDbContext db) => _db = db;

        public async Task<List<Book>> GetAllAsync() =>
            await _db.Books.Include(b => b.Author).Include(b => b.Category).ToListAsync();

        public async Task<Book?> GetByIdAsync(int id) =>
            await _db.Books.Include(b => b.Author).Include(b => b.Category)
                           .FirstOrDefaultAsync(b => b.Id == id);

        public async Task<Book> AddAsync(Book book)
        {
            bool duplicate = await _db.Books
                .AnyAsync(b => b.Title.ToLower() == book.Title.ToLower() &&
                               b.AuthorId == book.AuthorId);

            if (duplicate)
                throw new InvalidOperationException("Denne boken finnes allerede for denne forfatteren.");

            _db.Books.Add(book);
            await _db.SaveChangesAsync();
            return book;
        }

        public async Task<bool> UpdateAsync(Book book)
        {
            var existing = await _db.Books.FindAsync(book.Id);
            if (existing == null)
                throw new ArgumentException("Boken ble ikke funnet.");

            bool duplicate = await _db.Books
                .AnyAsync(b => b.Id != book.Id &&
                               b.Title.ToLower() == book.Title.ToLower() &&
                               b.AuthorId == book.AuthorId);

            if (duplicate)
                throw new InvalidOperationException("Denne boken finnes allerede for denne forfatteren.");

            existing.Title = book.Title;
            existing.Year = book.Year;
            existing.Description = book.Description;
            existing.AuthorId = book.AuthorId;
            existing.CategoryId = book.CategoryId;

            await _db.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var b = await _db.Books.FindAsync(id);
            if (b == null) return false;

            _db.Books.Remove(b);
            await _db.SaveChangesAsync();
            return true;
        }
    }

}