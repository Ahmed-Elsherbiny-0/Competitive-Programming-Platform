using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Application.Tests.Dtos
{
    public  record AnswerDto(string Content,bool IsCorrect,string Explanation);
}
