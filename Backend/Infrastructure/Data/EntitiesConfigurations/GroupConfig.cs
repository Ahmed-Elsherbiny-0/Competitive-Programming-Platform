using Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Data.EntitiesConfigurations
{
    public class GroupConfig : IEntityTypeConfiguration<Group>
    {

        public void Configure(EntityTypeBuilder<Group> builder)
        {
            builder.HasKey(g => g.Id);
            builder.Property(g => g.Name).IsRequired().HasMaxLength(100);
                builder.Property(g => g.Description).HasMaxLength(500);
                builder.HasMany(g => g.Members).WithOne(m => m.Group).HasForeignKey(m => m.GroupId);
            builder.HasMany(g => g.Problems).WithOne();
                builder.HasMany(g => g.Submissions).WithOne(s => s.Group).HasForeignKey(s => s.GroupId);
            
        }
    }
}