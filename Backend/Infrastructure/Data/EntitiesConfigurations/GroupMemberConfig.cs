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
        public class GroupMemberConfig:IEntityTypeConfiguration<GroupMember>
        {
            public void Configure(EntityTypeBuilder<GroupMember> builder)
            {
                builder.HasKey(gm => gm.Id);
                builder.Property(gm => gm.Role).IsRequired();
                builder.HasOne(gm => gm.ApplicationUser).WithMany().HasForeignKey(gm => gm.ApplicationUserId).OnDelete(DeleteBehavior.NoAction);
            builder.HasIndex(gm => new { gm.GroupId, gm.ApplicationUserId }).IsUnique();
        }
        }
    }