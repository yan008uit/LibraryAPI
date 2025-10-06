using LibraryAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace LibraryAPI.Data
{

    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Book> Books => Set<Book>();
        public DbSet<Author> Authors => Set<Author>();
        public DbSet<Category> Categories => Set<Category>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Author>().HasData(
                new Author { Id = 1, FirstName = "Knut", LastName = "Hamsun" },
                new Author { Id = 2, FirstName = "Sigrid", LastName = "Undset" },
                new Author { Id = 3, FirstName = "J.K.", LastName = "Rowling" }
            );

            modelBuilder.Entity<Category>().HasData(
                new Category { Id = 1, Name = "Roman" },
                new Category { Id = 2, Name = "Historisk" },
                new Category { Id = 3, Name = "Fantasy" }
            );

            modelBuilder.Entity<Book>().HasData(
                new Book { Id = 1, Title = "Sult", Description = "En roman av Hamsun.", Year = 1890, AuthorId = 1, CategoryId = 1 },
                new Book { Id = 2, Title = "Kristin Lavransdatter", Description = "En trilogi av Sigrid Undset.", Year = 1920, AuthorId = 2, CategoryId = 2 },
                new Book { Id = 3, Title = "Harry Potter og de vises stein", Description = "Første bok i serien.", Year = 1997, AuthorId = 3, CategoryId = 3 }
            );
        }
    }

}