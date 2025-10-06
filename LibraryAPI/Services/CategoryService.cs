using LibraryAPI.Data;
using LibraryAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace LibraryAPI.Services
{
    public class CategoryService : ICategoryService
    {
        private readonly AppDbContext _db;
        public CategoryService(AppDbContext db) => _db = db;

        public async Task<IEnumerable<Category>> GetAllAsync() => await _db.Categories.ToListAsync();

        public async Task<Category> GetByIdAsync(int id)
        {
            var category = await _db.Categories.FindAsync(id);
            if (category == null)
                throw new InvalidOperationException("Kategori ikke funnet");
            return category;
        }

        public async Task<Category> AddAsync(Category category)
        {
            if (string.IsNullOrWhiteSpace(category.Name))
                throw new ArgumentException("Kategori må ha et navn");

            bool exists = await _db.Categories.AnyAsync(c => c.Name.ToLower() == category.Name.ToLower());
            if (exists) throw new InvalidOperationException("Kategori finnes allerede");

            _db.Categories.Add(category);
            await _db.SaveChangesAsync();
            return category;
        }

        public async Task DeleteAsync(int id)
        {
            var category = await _db.Categories.FindAsync(id);
            if (category == null) throw new InvalidOperationException("Kategori ikke funnet");

            _db.Categories.Remove(category);
            await _db.SaveChangesAsync();
        }
    }

}