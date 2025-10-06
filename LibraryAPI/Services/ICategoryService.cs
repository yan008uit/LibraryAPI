using LibraryAPI.Models;

namespace LibraryAPI.Services
{
    public interface ICategoryService
    {
        Task<IEnumerable<Category>> GetAllAsync();
        Task<Category> GetByIdAsync(int id);
        Task<Category> AddAsync(Category category);
        Task DeleteAsync(int id);
    }
}