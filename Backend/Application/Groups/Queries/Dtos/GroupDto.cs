using Application.Dtos;
using Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Groups.Queries.Dtos
{
    public  record GroupDto(int Id, string Name,string Description,PhotoDto Photo,DateTime CreatedAt,int TotalMembers);
   
}
