using Domain.Entities;
using Domain.Specifications;
using FluentValidation;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Specifications
{
    public class UserEamilOrUserNameSpec:BaseSpecifications<ApplicationUser>
    {
        public UserEamilOrUserNameSpec(string username):base(u => u.UserName == username || u.Email == username)
        {
            
        }
    }
}
