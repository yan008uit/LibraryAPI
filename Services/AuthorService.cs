using LibraryAPI.Data;
using LibraryAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace LibraryAPI.Services
{
    public class AuthorService : IAuthorService
    {
        private readonly AppDbContext _db;
        public AuthorService(AppDbContext db) => _db = db;

        public async Task<IEnumerable<Author>> GetAllAsync() =>
            await _db.Authors.ToListAsync();

        public async Task<Author?> GetByIdAsync(int id) =>
            await _db.Authors.FindAsync(id);

        public async Task<Author?> GetByNameAsync(string firstName, string lastName) =>
            await _db.Authors
                     .FirstOrDefaultAsync(a => a.FirstName.ToLower() == firstName.ToLower()
                                            && a.LastName.ToLower() == lastName.ToLower());

        public async Task<Author> AddAsync(Author author)
        {
            if (string.IsNullOrWhiteSpace(author.FirstName) || string.IsNullOrWhiteSpace(author.LastName))
                throw new ArgumentException("Fornavn og etternavn må fylles inn.");

            var exists = await GetByNameAsync(author.FirstName, author.LastName);
            if (exists != null)
                throw new InvalidOperationException("Forfatteren finnes allerede.");

            _db.Authors.Add(author);
            await _db.SaveChangesAsync();
            return author;
        }

        public async Task UpdateAsync(Author author)
        {
            _db.Authors.Update(author);
            await _db.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var a = await _db.Authors.FindAsync(id);
            if (a != null)
            {
                _db.Authors.Remove(a);
                await _db.SaveChangesAsync();
            }
        }
    }

}